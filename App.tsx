import React, { useState, useEffect, useRef } from 'react';
import { Bean, BrewLog, ViewState, UserProfile, BrewMethod } from './types';
import BeanList from './components/BeanList';
import BrewLogger from './components/BrewLogger';
import Settings from './components/Settings';
import LoginScreen from './components/LoginScreen';
import { Coffee, BarChart3, PlusCircle, History, ChevronRight, Settings2, X, Edit, Timer, Scale, Thermometer, PenTool } from 'lucide-react';

const STORAGE_KEY_USERS = 'caphelog_users';
// Helper to get scoped keys
const getUserKeys = (userId: string) => ({
  beans: `caphelog_user_${userId}_beans`,
  logs: `caphelog_user_${userId}_logs`,
  grinders: `caphelog_user_${userId}_grinders`,
  methods: `caphelog_user_${userId}_methods`
});

function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [view, setView] = useState<ViewState>('LOGIN');
  
  // Specific state to handle deep-linking to settings tab
  const [settingsTab, setSettingsTab] = useState<string>('BACKUP');
  
  const [users, setUsers] = useState<UserProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USERS);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load users", e);
      return [];
    }
  });
  
  const [beans, setBeans] = useState<Bean[]>([]);
  const [logs, setLogs] = useState<BrewLog[]>([]);
  const [grinders, setGrinders] = useState<string[]>([]);
  const [methods, setMethods] = useState<string[]>([]);
  
  const [selectedLog, setSelectedLog] = useState<BrewLog | null>(null);
  const [editingLog, setEditingLog] = useState<BrewLog | null>(null);

  // --- DATA GUARD v2.0 (The Fortress) ---
  // 'IDLE': No user selected
  // 'LOADING': User selected, fetching from LS
  // 'READY': Data fetched, safe to enable saving
  const [dataStatus, setDataStatus] = useState<'IDLE' | 'LOADING' | 'READY'>('IDLE');

  // 1. LOAD DATA EFFECT
  useEffect(() => {
    if (currentUser) {
      setDataStatus('LOADING');
      const keys = getUserKeys(currentUser.id);
      
      try {
        console.log(`[Data] Loading for ${currentUser.name}...`);
        const savedBeans = localStorage.getItem(keys.beans);
        const savedLogs = localStorage.getItem(keys.logs);
        const savedGrinders = localStorage.getItem(keys.grinders);
        const savedMethods = localStorage.getItem(keys.methods);

        // Parsing with safety checks
        let parsedBeans = savedBeans ? JSON.parse(savedBeans) : [];
        // Ensure migration/structure integrity
        parsedBeans = parsedBeans.map((b: any) => ({
          ...b,
          isDeleted: b.isDeleted ?? false,
          isActive: b.isActive ?? true,
          remainingWeight: b.remainingWeight ?? b.totalWeight
        }));

        let parsedLogs = savedLogs ? JSON.parse(savedLogs) : [];
        parsedLogs = parsedLogs.map((l: any) => ({ ...l, isDeleted: l.isDeleted ?? false }));

        setBeans(parsedBeans);
        setLogs(parsedLogs);
        
        // Defaults
        const defaultGrinders = ['Comandante C40', '1Zpresso K-Plus'];
        setGrinders(savedGrinders ? JSON.parse(savedGrinders) : defaultGrinders);
        
        const defaultMethods = Object.values(BrewMethod);
        setMethods(savedMethods ? JSON.parse(savedMethods) : defaultMethods);

        // CRITICAL: Only set READY after everything is set in state
        setDataStatus('READY');
        setView('DASHBOARD');
        console.log(`[Data] Ready.`);
      } catch (e) {
        console.error("[Data] CRITICAL ERROR LOADING:", e);
        alert("Error loading data. Do not save/refresh.");
        // We stay in LOADING state so we never save corrupted empty data
      }
    } else {
      setDataStatus('IDLE');
      setBeans([]);
      setLogs([]);
      setView('LOGIN');
    }
  }, [currentUser]);

  // 2. SAVE DATA EFFECT (Strictly Guarded)
  useEffect(() => {
    // ABSOLUTE BLOCK: Never save if we aren't fully ready.
    if (!currentUser || dataStatus !== 'READY') return;

    const keys = getUserKeys(currentUser.id);
    
    // Use a small timeout to debounce rapid changes (optional optimization)
    const handler = setTimeout(() => {
      localStorage.setItem(keys.beans, JSON.stringify(beans));
      localStorage.setItem(keys.logs, JSON.stringify(logs));
      localStorage.setItem(keys.grinders, JSON.stringify(grinders));
      localStorage.setItem(keys.methods, JSON.stringify(methods));
    }, 500);

    return () => clearTimeout(handler);
  }, [beans, logs, grinders, methods, currentUser, dataStatus]);


  // User Management
  const handleCreateUser = (name: string, avatar: string) => {
    const newUser: UserProfile = { id: crypto.randomUUID(), name, avatar, lastLogin: new Date().toISOString() };
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(updatedUsers));
    setCurrentUser(newUser); 
  };

  const handleDeleteUser = (id: string) => {
    const updatedUsers = users.filter(u => u.id !== id);
    setUsers(updatedUsers);
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(updatedUsers));
    const keys = getUserKeys(id);
    localStorage.removeItem(keys.beans);
    localStorage.removeItem(keys.logs);
    localStorage.removeItem(keys.grinders);
    localStorage.removeItem(keys.methods);
  };

  const handleLogin = (user: UserProfile) => {
    // Optimistic update for UI, real save happens in effect
    const updatedUser = { ...user, lastLogin: new Date().toISOString() };
    const updatedUsers = users.map(u => u.id === user.id ? updatedUser : u);
    setUsers(updatedUsers);
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(updatedUsers));
    setCurrentUser(updatedUser);
  };

  // Logic
  const handleSoftDeleteLog = (id: string) => {
    if(confirm('Move log to trash?')) {
        setLogs(prev => prev.map(l => l.id === id ? { ...l, isDeleted: true } : l));
        if (selectedLog?.id === id) setSelectedLog(null);
    }
  };
  const handleRestoreLog = (id: string) => setLogs(prev => prev.map(l => l.id === id ? { ...l, isDeleted: false } : l));
  const handleHardDeleteLog = (id: string) => { if(confirm('Permanently delete?')) setLogs(prev => prev.filter(l => l.id !== id)); };

  const handleAddBean = (bean: Bean) => setBeans(prev => [bean, ...prev]);
  const handleEditBean = (updatedBean: Bean) => setBeans(prev => prev.map(b => b.id === updatedBean.id ? updatedBean : b));
  const handleDeleteBean = (id: string) => {
    if (window.confirm("Move this bean to trash?")) {
      setBeans(prev => prev.map(b => b.id === id ? { ...b, isDeleted: true } : b));
    }
  };
  const handleRestoreBean = (id: string) => setBeans(prev => prev.map(b => b.id === id ? { ...b, isDeleted: false, isActive: true } : b));
  const handleHardDeleteBean = (id: string) => { if (window.confirm("Permanently delete?")) setBeans(prev => prev.filter(b => b.id !== id)); };
  const handleToggleBeanStatus = (id: string) => setBeans(prev => prev.map(b => b.id === id ? { ...b, isActive: !b.isActive } : b));

  const handleAddLog = (log: BrewLog) => {
    if (editingLog) {
       setLogs(prev => prev.map(l => l.id === log.id ? log : l));
       setEditingLog(null);
    } else {
       setLogs(prev => [log, ...prev]);
       // Deduct weight logic
       setBeans(prev => prev.map(bean => {
         if (bean.id === log.beanId) {
           const newWeight = Math.max(0, bean.remainingWeight - log.dose);
           return { ...bean, remainingWeight: newWeight, isActive: newWeight > 0 };
         }
         return bean;
       }));
    }
    setView('HISTORY');
  };

  // Weapons
  const handleAddGrinder = (name: string) => { if (!grinders.includes(name)) setGrinders(prev => [...prev, name]); };
  const handleDeleteGrinder = (name: string) => { setGrinders(prev => prev.filter(g => g !== name)); };
  const handleAddMethod = (name: string) => { if (!methods.includes(name)) setMethods(prev => [...prev, name]); };
  const handleDeleteMethod = (name: string) => { setMethods(prev => prev.filter(m => m !== name)); };

  const handleImportData = (data: any) => {
    const importedBeans = (data.beans || []).map((b: any) => ({
      ...b,
      isDeleted: b.isDeleted ?? false,
      isActive: b.isActive ?? true,
      remainingWeight: b.remainingWeight ?? b.totalWeight
    }));
    setBeans(prev => [...prev, ...importedBeans]);
    if (data.logs) setLogs(prev => [...prev, ...data.logs]);
    if (data.grinders) setGrinders(prev => Array.from(new Set([...prev, ...data.grinders])));
    if (data.methods) setMethods(prev => Array.from(new Set([...prev, ...data.methods])));
    alert("Data imported successfully!");
  };

  const startEditLog = () => {
    if (selectedLog) {
      setEditingLog(selectedLog);
      setSelectedLog(null);
      setView('BREW');
    }
  };

  // Derived State
  const activeBeans = beans.filter(b => b.isActive && !b.isDeleted);
  const activeLogs = logs.filter(l => !l.isDeleted);
  const totalBrews = activeLogs.length;
  const totalCoffeeConsumed = activeLogs.reduce((sum, log) => sum + log.dose, 0);

  if (!currentUser || view === 'LOGIN') {
    return (
      <div className="bg-black min-h-screen">
        <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 bg-noise opacity-50"></div>
        <LoginScreen users={users} onLogin={handleLogin} onCreateUser={handleCreateUser} onDeleteUser={handleDeleteUser} />
      </div>
    );
  }

  const renderContent = () => {
    switch (view) {
      case 'BEANS':
        return <BeanList beans={beans} onAddBean={handleAddBean} onEditBean={handleEditBean} onDeleteBean={handleDeleteBean} onToggleStatus={handleToggleBeanStatus} />;
      case 'BREW':
        return (
          <BrewLogger 
            activeBeans={activeBeans.concat(beans.filter(b => b.id === editingLog?.beanId && !b.isActive))} 
            onAddLog={handleAddLog} 
            onCancel={() => { setEditingLog(null); setView('DASHBOARD'); }}
            grinders={grinders} methods={methods}
            initialLog={editingLog}
          />
        );
      case 'SETTINGS':
        return (
          <Settings 
            user={currentUser} beans={beans} logs={logs} grinders={grinders} methods={methods}
            onLogout={() => setCurrentUser(null)} onImportData={handleImportData}
            onRestoreBean={handleRestoreBean} onHardDeleteBean={handleHardDeleteBean}
            onRestoreLog={handleRestoreLog} onHardDeleteLog={handleHardDeleteLog}
            onAddGrinder={handleAddGrinder} onDeleteGrinder={handleDeleteGrinder}
            onAddMethod={handleAddMethod} onDeleteMethod={handleDeleteMethod}
            activeTab={settingsTab} onTabChange={setSettingsTab}
          />
        );
      case 'HISTORY':
        return (
          <div className="space-y-6 relative z-10 pb-20">
             <div className="flex justify-between items-end mb-2"><div><h2 className="text-3xl font-bold text-white tracking-tight">History</h2></div></div>
             {activeLogs.length === 0 ? (
                <div className="text-center p-12 bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/5 border-dashed"><p className="text-zinc-500">No brew history yet.</p></div>
             ) : (
               activeLogs.map(log => {
                 const bean = beans.find(b => b.id === log.beanId);
                 return (
                   <div key={log.id} onClick={() => setSelectedLog(log)} className="bg-zinc-900/80 backdrop-blur-xl p-6 rounded-[2rem] border border-white/10 shadow-lg relative group cursor-pointer hover:bg-zinc-800 transition-all">
                     <button 
                        onClick={(e) => { e.stopPropagation(); handleSoftDeleteLog(log.id); }} 
                        className="absolute top-4 right-4 bg-white/5 hover:bg-red-500 hover:text-white text-zinc-500 p-2 rounded-full transition-all z-20"
                     >
                        <X className="w-4 h-4" />
                     </button>
                     <div className="flex flex-col gap-1 mb-6 border-b border-white/5 pb-4 mr-8">
                        <span className="text-2xl font-black text-white leading-tight tracking-tight line-clamp-2 pr-4">{bean?.name || 'Unknown Bean'}</span>
                        <div className="flex justify-between items-center mt-1">
                           <span className="text-lg font-bold text-zinc-400">{new Date(log.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                           <div className="shrink-0 flex items-center gap-1 bg-yellow-500/10 px-2.5 py-1 rounded-lg border border-yellow-500/20">
                             <span className="text-yellow-400 font-bold">★</span><span className="text-yellow-100 font-bold">{log.rating}</span>
                           </div>
                        </div>
                        <span className="text-sm font-medium text-blue-400 mt-1">{log.method}</span>
                     </div>
                     <div className="grid grid-cols-4 gap-2">
                        <div className="bg-black/20 rounded-xl p-2 text-center border border-white/5"><div className="text-[10px] text-zinc-500 uppercase font-bold">Dose</div><div className="font-bold text-white text-lg">{log.dose}g</div></div>
                        <div className="bg-black/20 rounded-xl p-2 text-center border border-white/5"><div className="text-[10px] text-zinc-500 uppercase font-bold">Yield</div><div className="font-bold text-white text-lg">{log.yield}ml</div></div>
                        <div className="bg-black/20 rounded-xl p-2 text-center border border-white/5"><div className="text-[10px] text-zinc-500 uppercase font-bold">Time</div><div className="font-bold text-white text-lg">{Math.floor(log.timeSeconds / 60)}:{String(log.timeSeconds % 60).padStart(2, '0')}</div></div>
                        <div className="bg-black/20 rounded-xl p-2 text-center border border-white/5"><div className="text-[10px] text-zinc-500 uppercase font-bold">Ratio</div><div className="font-bold text-zinc-300 text-lg">1:{(log.dose > 0 ? (log.yield/log.dose).toFixed(1) : 0)}</div></div>
                     </div>
                   </div>
                 );
               })
             )}
          </div>
        );
      case 'DASHBOARD':
      default:
        return (
          <div className="space-y-8 relative z-10">
            <div className="flex justify-between items-center">
              <div>
                 <h1 className="text-4xl font-black text-white tracking-tighter">Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">{currentUser.name}</span></h1>
                 <p className="text-zinc-400 text-sm mt-1">Ready to brew something amazing?</p>
              </div>
              <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-blue-500 to-purple-600">
                 <img src={currentUser.avatar} alt="User" className="w-full h-full rounded-full object-cover border-2 border-black" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-zinc-900/60 backdrop-blur-xl border border-white/10 text-white p-6 rounded-[2.5rem] relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><Coffee className="w-20 h-20" /></div>
                <div className="text-zinc-500 text-xs uppercase tracking-widest font-bold mb-2">Total Brews</div>
                <div className="text-4xl font-bold flex items-end gap-2 text-white">{totalBrews} <span className="text-sm font-medium text-zinc-500 mb-2">cups</span></div>
              </div>
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-6 rounded-[2.5rem] shadow-xl shadow-blue-900/30 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform"><BarChart3 className="w-20 h-20" /></div>
                <div className="text-blue-200 text-xs uppercase tracking-widest font-bold mb-2">Consumed</div>
                <div className="text-4xl font-bold flex items-end gap-2">{(totalCoffeeConsumed / 1000).toFixed(1)} <span className="text-sm font-medium text-blue-200 mb-2">kg</span></div>
              </div>
            </div>

            {/* My Weapons Shortcut */}
            <div onClick={() => { setSettingsTab('WEAPONS'); setView('SETTINGS'); }} className="bg-gradient-to-r from-zinc-800 to-zinc-900 p-4 rounded-[2rem] border border-white/5 flex items-center justify-between cursor-pointer active:scale-95 transition-transform group hover:border-white/20">
               <div className="flex items-center gap-4">
                  <div className="bg-yellow-500/10 p-4 rounded-full text-yellow-500 group-hover:bg-yellow-500 group-hover:text-black transition-all shadow-[0_0_15px_rgba(234,179,8,0.2)]"><PenTool className="w-6 h-6" /></div>
                  <div><div className="font-bold text-white text-lg">My Weapons</div><div className="text-xs text-zinc-500">Manage Grinders & Methods</div></div>
               </div>
               <div className="bg-white/5 p-2 rounded-full"><ChevronRight className="text-zinc-400 group-hover:text-white" /></div>
            </div>

            <button onClick={() => { setEditingLog(null); setView('BREW'); }} className="w-full bg-white/5 backdrop-blur-lg border border-white/10 p-5 rounded-[2rem] flex items-center justify-between group hover:bg-white/10 transition-all shadow-lg hover:shadow-blue-500/10 active:scale-95">
              <div className="flex items-center gap-5">
                <div className="bg-blue-500 text-white p-4 rounded-full shadow-lg shadow-blue-500/40 group-hover:scale-110 transition-transform"><PlusCircle className="w-6 h-6" /></div>
                <div className="text-left"><h3 className="font-bold text-xl text-white">Log New Brew</h3><p className="text-sm text-zinc-400">Record parameters & taste</p></div>
              </div>
              <ChevronRight className="text-zinc-600 group-hover:text-white transition-colors" />
            </button>
            <div>
               <div className="flex justify-between items-center mb-4 px-2"><h3 className="font-bold text-xl text-white">Active Beans</h3><button onClick={() => setView('BEANS')} className="text-sm text-blue-400 font-medium hover:text-blue-300">View All</button></div>
               <div className="space-y-3">
                  {activeBeans.slice(0, 3).map(bean => (
                    <div key={bean.id} className="bg-zinc-900/40 backdrop-blur-md p-4 rounded-[1.5rem] border border-white/5 flex justify-between items-center hover:bg-white/5 transition-colors cursor-pointer" onClick={() => setView('BEANS')}>
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20"><Coffee className="w-5 h-5 text-blue-400" /></div>
                          <div><div className="font-bold text-white text-base">{bean.name}</div><div className="text-xs text-zinc-500 uppercase tracking-wide">{bean.roaster}</div></div>
                       </div>
                       <div className="text-right"><div className="text-sm font-bold text-blue-400">{bean.remainingWeight}g</div><div className="text-[10px] text-zinc-600 font-bold uppercase">left</div></div>
                    </div>
                  ))}
                  {activeBeans.length === 0 && <div className="text-center p-8 border border-white/5 rounded-[2rem] border-dashed"><p className="text-sm text-zinc-500 italic">No active beans found.</p></div>}
               </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pb-24 font-sans relative overflow-hidden selection:bg-blue-500/30">
       <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 bg-noise"></div>
      <main className="p-6 max-w-lg mx-auto animate-fade-in relative pb-safe">
        {renderContent()}
      </main>

      {/* Log Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={() => setSelectedLog(null)}>
           <div className="bg-zinc-900 border border-white/10 w-full max-w-md rounded-[2.5rem] p-6 shadow-2xl animate-fade-in-up" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-2xl font-bold text-white">Brew Details</h3>
                 <button onClick={() => setSelectedLog(null)} className="bg-white/5 p-2 rounded-full text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-6">
                 <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <div><div className="text-xs text-zinc-500 uppercase font-bold">Bean</div><div className="text-lg font-bold text-white">{beans.find(b => b.id === selectedLog.beanId)?.name || 'Unknown'}</div></div>
                    <div className="text-right"><div className="text-xs text-zinc-500 uppercase font-bold">Date</div><div className="text-white">{new Date(selectedLog.date).toLocaleDateString()}</div></div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-black/20 p-3 rounded-2xl border border-white/5"><div className="text-[10px] text-zinc-500 uppercase mb-1">Method</div><div className="font-medium text-zinc-200">{selectedLog.method}</div></div>
                     <div className="bg-black/20 p-3 rounded-2xl border border-white/5"><div className="text-[10px] text-zinc-500 uppercase mb-1">Grinder</div><div className="font-medium text-zinc-200">{selectedLog.grinder || 'N/A'}</div></div>
                 </div>
                 <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="bg-black/20 p-3 rounded-2xl"><Scale className="w-4 h-4 mx-auto text-blue-400 mb-1" /><div className="text-lg font-bold">{selectedLog.dose}g</div><div className="text-[10px] text-zinc-500 uppercase">Dose</div></div>
                    <div className="bg-black/20 p-3 rounded-2xl"><Timer className="w-4 h-4 mx-auto text-blue-400 mb-1" /><div className="text-lg font-bold">{Math.floor(selectedLog.timeSeconds/60)}:{String(selectedLog.timeSeconds%60).padStart(2,'0')}</div><div className="text-[10px] text-zinc-500 uppercase">Time</div></div>
                    <div className="bg-black/20 p-3 rounded-2xl"><Thermometer className="w-4 h-4 mx-auto text-blue-400 mb-1" /><div className="text-lg font-bold">{selectedLog.temperature}°C</div><div className="text-[10px] text-zinc-500 uppercase">Temp</div></div>
                 </div>
                 <div className="bg-black/20 p-4 rounded-2xl border border-white/5"><div className="text-xs text-zinc-500 uppercase font-bold mb-2">Notes</div><p className="text-zinc-300 italic">"{selectedLog.tastingNotes}"</p></div>
                 <button onClick={startEditLog} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all"><Edit className="w-4 h-4" /> Edit Log</button>
              </div>
           </div>
        </div>
      )}

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[400px] bg-white/10 backdrop-blur-2xl border border-white/10 rounded-full shadow-2xl z-40">
        <div className="flex justify-around items-center p-2">
          <NavButton icon={<BarChart3 />} label="Home" isActive={view === 'DASHBOARD'} onClick={() => setView('DASHBOARD')} />
          <NavButton icon={<Coffee />} label="Beans" isActive={view === 'BEANS'} onClick={() => setView('BEANS')} />
          <div className="relative -top-8"><button onClick={() => { setEditingLog(null); setView('BREW'); }} className="bg-gradient-to-b from-blue-500 to-blue-600 text-white w-16 h-16 rounded-full shadow-[0_8px_20px_rgba(37,99,235,0.4)] hover:scale-105 transition-transform flex items-center justify-center border-4 border-black"><PlusCircle className="w-8 h-8" /></button></div>
          <NavButton icon={<History />} label="Logs" isActive={view === 'HISTORY'} onClick={() => setView('HISTORY')} />
          <NavButton icon={<Settings2 />} label="Settings" isActive={view === 'SETTINGS'} onClick={() => { setSettingsTab('BACKUP'); setView('SETTINGS'); }} /> 
        </div>
      </nav>
    </div>
  );
}

const NavButton = ({ icon, label, isActive, onClick }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }) => (
  <button onClick={onClick} className={`flex flex-col items-center justify-center w-14 h-14 rounded-full transition-all duration-300 ${isActive ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>{React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { className: `w-6 h-6 mb-0.5 ${isActive ? 'stroke-[2.5px]' : ''}` }) : icon}{isActive && <span className="w-1 h-1 bg-blue-400 rounded-full mt-1"></span>}</button>
);

export default App;