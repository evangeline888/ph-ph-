import React, { useRef, useState } from 'react';
import { Bean, BrewLog, UserProfile } from '../types';
import { Download, Database, FileSpreadsheet, Smartphone, ShieldCheck, Upload, LogOut, Trash2, Archive, RotateCcw, XOctagon, PenTool, X, Plus } from 'lucide-react';

interface SettingsProps {
  user: UserProfile;
  beans: Bean[];
  logs: BrewLog[];
  grinders: string[];
  methods: string[];
  onLogout: () => void;
  onImportData: (data: any) => void;
  onRestoreBean: (id: string) => void;
  onHardDeleteBean: (id: string) => void;
  onRestoreLog: (id: string) => void;
  onHardDeleteLog: (id: string) => void;
  onAddGrinder: (name: string) => void;
  onDeleteGrinder: (name: string) => void;
  onAddMethod: (name: string) => void;
  onDeleteMethod: (name: string) => void;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ 
  user, beans, logs, grinders, methods,
  onLogout, onImportData, onRestoreBean, onHardDeleteBean, onRestoreLog, onHardDeleteLog,
  onAddGrinder, onDeleteGrinder, onAddMethod, onDeleteMethod,
  activeTab: propActiveTab, onTabChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [internalActiveTab, setInternalActiveTab] = useState<'BACKUP' | 'BEANS' | 'TRASH' | 'WEAPONS'>('BACKUP');
  const [newItem, setNewItem] = useState('');

  const activeTab = propActiveTab || internalActiveTab;
  const setActiveTab = onTabChange || ((tab: any) => setInternalActiveTab(tab));

  // Filter lists
  const archivedBeans = beans.filter(b => !b.isActive && !b.isDeleted);
  const deletedBeans = beans.filter(b => b.isDeleted);
  const deletedLogs = logs.filter(l => l.isDeleted);

  // Helper to escape CSV fields
  const safeCSV = (str: string | number | undefined) => {
    if (str === undefined || str === null) return '';
    const stringValue = String(str);
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  };

  const exportLogsToCSV = () => {
    const activeLogs = logs.filter(l => !l.isDeleted);
    const headers = ['Date', 'Time', 'Bean Name', 'Roaster', 'Method', 'Dose (g)', 'Yield (g)', 'Ratio', 'Brew Time (s)', 'Temp (C)', 'Grind', 'Rating', 'Notes'];
    const rows = activeLogs.map(log => {
      const bean = beans.find(b => b.id === log.beanId);
      const ratio = log.dose > 0 ? (log.yield / log.dose).toFixed(2) : '0';
      const date = new Date(log.date).toLocaleDateString();
      const time = new Date(log.date).toLocaleTimeString();
      return [
        safeCSV(date), safeCSV(time), safeCSV(bean?.name || 'Unknown Bean'), safeCSV(bean?.roaster || 'Unknown'),
        safeCSV(log.method), safeCSV(log.dose), safeCSV(log.yield), safeCSV(`1:${ratio}`),
        safeCSV(log.timeSeconds), safeCSV(log.temperature), safeCSV(log.grindSetting), safeCSV(log.rating), safeCSV(log.tastingNotes)
      ].join(',');
    });
    downloadFile([headers.join(','), ...rows].join('\n'), `logs_${user.name}_${new Date().toISOString().slice(0,10)}.csv`, 'text/csv');
  };

  const exportBeansToCSV = () => {
    const headers = ['Roaster', 'Name', 'Origin', 'Process', 'Variety', 'Roast Date', 'Total Weight', 'Remaining', 'Rating', 'Flavor Notes'];
    const rows = beans.filter(b => !b.isDeleted).map(bean => [
        safeCSV(bean.roaster), safeCSV(bean.name), safeCSV(bean.origin), safeCSV(bean.process), safeCSV(bean.variety),
        safeCSV(bean.roastDate), safeCSV(bean.totalWeight), safeCSV(bean.remainingWeight), safeCSV(bean.rating), safeCSV(bean.flavorNotes)
      ].join(',')
    );
    downloadFile([headers.join(','), ...rows].join('\n'), `inventory_${user.name}_${new Date().toISOString().slice(0,10)}.csv`, 'text/csv');
  };

  const exportFullBackup = () => {
    const backup = { user, beans, logs, grinders, methods, exportDate: new Date().toISOString(), appVersion: '2.1' };
    downloadFile(JSON.stringify(backup, null, 2), `backup_${user.name}_${new Date().toISOString().slice(0,10)}.json`, 'application/json');
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (confirm(`Import data from backup?`)) {
          onImportData(data);
        }
      } catch (err) {
        alert("Invalid backup file.");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; 
  };

  const downloadFile = (content: string, fileName: string, contentType: string) => {
    const a = document.createElement("a");
    const file = new Blob([content], { type: contentType });
    a.href = URL.createObjectURL(file);
    a.download = fileName;
    a.click();
  };

  const storageSize = ((JSON.stringify(beans).length + JSON.stringify(logs).length) / 1024).toFixed(2);

  return (
    <div className="space-y-6 relative z-10 pb-10">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Settings</h2>
          <p className="text-blue-400/80 text-sm font-medium mt-1">Manage data for {user.name}</p>
        </div>
        <button onClick={onLogout} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-full text-sm font-bold border border-red-500/20 flex items-center gap-2 transition-colors">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-white/5 rounded-2xl border border-white/5">
        <button onClick={() => setActiveTab('BACKUP')} className={`py-3 rounded-xl text-[10px] md:text-sm font-bold transition-all ${activeTab === 'BACKUP' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}>Backup</button>
        <button onClick={() => setActiveTab('BEANS')} className={`py-3 rounded-xl text-[10px] md:text-sm font-bold transition-all ${activeTab === 'BEANS' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}>Beans</button>
        <button onClick={() => setActiveTab('WEAPONS')} className={`py-3 rounded-xl text-[10px] md:text-sm font-bold transition-all ${activeTab === 'WEAPONS' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}>Weapons</button>
        <button onClick={() => setActiveTab('TRASH')} className={`py-3 rounded-xl text-[10px] md:text-sm font-bold transition-all ${activeTab === 'TRASH' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}>Trash</button>
      </div>

      {activeTab === 'BACKUP' && (
        <div className="space-y-6 animate-fade-in">
          {/* Backup & Restore */}
          <div className="bg-zinc-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white/10 overflow-hidden">
            <div className="p-6 border-b border-white/5 bg-gradient-to-r from-blue-900/20 to-purple-900/10">
              <div className="flex items-center gap-3 mb-2">
                 <ShieldCheck className="w-6 h-6 text-blue-400" />
                <h3 className="text-lg font-bold text-white">Backup & Restore</h3>
              </div>
              <p className="text-sm text-zinc-400">Save your complete history or restore from a previous file.</p>
            </div>
            
            <div className="p-6 space-y-3">
               <button onClick={exportFullBackup} className="w-full bg-blue-600 hover:bg-blue-500 text-white p-4 rounded-2xl flex items-center justify-center gap-2 font-bold transition-all active:scale-95 shadow-lg shadow-blue-900/20">
                 <Download className="w-5 h-5" /> Download Full JSON Backup
              </button>
              
              <button onClick={handleImportClick} className="w-full bg-zinc-800 hover:bg-zinc-700 text-white p-4 rounded-2xl flex items-center justify-center gap-2 font-bold transition-all active:scale-95 border border-white/5">
                 <Upload className="w-5 h-5 text-zinc-400" /> Import JSON Backup
              </button>
              <input type="file" accept=".json" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            </div>
          </div>
          {/* CSV Exports */}
          <div className="bg-zinc-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white/10 overflow-hidden">
             <div className="p-6 border-b border-white/5 bg-gradient-to-r from-emerald-900/20 to-teal-900/10">
                <div className="flex items-center gap-3 mb-2">
                   <FileSpreadsheet className="w-6 h-6 text-emerald-400" />
                   <h3 className="text-lg font-bold text-white">Spreadsheet Export</h3>
                </div>
             </div>
             <div className="p-6 space-y-4">
                <button onClick={exportLogsToCSV} className="w-full bg-white/5 hover:bg-white/10 border border-white/10 p-4 rounded-2xl flex items-center justify-between group transition-all active:scale-95">
                   <div className="flex items-center gap-3"><Download className="w-5 h-5 text-emerald-400" /><div className="text-left"><div className="font-bold text-white">Export Brew Logs</div><div className="text-xs text-zinc-500">.CSV format</div></div></div>
                </button>
                <button onClick={exportBeansToCSV} className="w-full bg-white/5 hover:bg-white/10 border border-white/10 p-4 rounded-2xl flex items-center justify-between group transition-all active:scale-95">
                   <div className="flex items-center gap-3"><Download className="w-5 h-5 text-purple-400" /><div className="text-left"><div className="font-bold text-white">Export Inventory</div><div className="text-xs text-zinc-500">.CSV format</div></div></div>
                </button>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'WEAPONS' && (
        <div className="space-y-6 animate-fade-in">
          {/* Grinders */}
          <div className="bg-zinc-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white/10 overflow-hidden">
             <div className="p-6 border-b border-white/5 bg-gradient-to-r from-yellow-900/20 to-orange-900/10">
                <div className="flex items-center gap-3 mb-1"><PenTool className="w-6 h-6 text-yellow-400" /><h3 className="text-lg font-bold text-white">Grinders</h3></div>
             </div>
             <div className="p-4 space-y-3">
                <div className="flex gap-2 mb-4">
                   <input type="text" value={newItem} onChange={e => setNewItem(e.target.value)} placeholder="Add new grinder..." className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2 outline-none" />
                   <button onClick={() => { if(newItem.trim()) { onAddGrinder(newItem.trim()); setNewItem(''); }}} className="bg-blue-500 text-white p-3 rounded-xl"><Plus className="w-5 h-5" /></button>
                </div>
                {grinders.map(g => (
                   <div key={g} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                      <span className="font-medium text-zinc-200">{g}</span>
                      <button onClick={() => { if(confirm('Delete this grinder?')) onDeleteGrinder(g) }} className="text-zinc-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                   </div>
                ))}
             </div>
          </div>

          {/* Methods */}
          <div className="bg-zinc-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white/10 overflow-hidden">
             <div className="p-6 border-b border-white/5 bg-gradient-to-r from-cyan-900/20 to-blue-900/10">
                <div className="flex items-center gap-3 mb-1"><FlaskConical className="w-6 h-6 text-cyan-400" /><h3 className="text-lg font-bold text-white">Methods</h3></div>
             </div>
             <div className="p-4 space-y-3">
                 <div className="flex gap-2 mb-4">
                   <input type="text" id="newMethodInput" placeholder="Add new method..." className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2 outline-none" 
                     onKeyDown={(e) => {
                       if(e.key === 'Enter') {
                          const val = (e.target as HTMLInputElement).value;
                          if(val.trim()) { onAddMethod(val.trim()); (e.target as HTMLInputElement).value = ''; }
                       }
                     }}
                   />
                </div>
                {methods.map(m => (
                   <div key={m} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                      <span className="font-medium text-zinc-200">{m}</span>
                      <button onClick={() => { if(confirm('Delete this method?')) onDeleteMethod(m) }} className="text-zinc-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                   </div>
                ))}
             </div>
          </div>
        </div>
      )}

      {activeTab === 'BEANS' && (
        <div className="space-y-6 animate-fade-in">
           <div className="bg-zinc-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white/10 overflow-hidden">
              <div className="p-6 border-b border-white/5 bg-gradient-to-r from-orange-900/20 to-amber-900/10">
                 <div className="flex items-center gap-3 mb-1">
                    <Archive className="w-6 h-6 text-orange-400" />
                    <h3 className="text-lg font-bold text-white">Archived Beans</h3>
                 </div>
              </div>
              <div className="p-4 space-y-2">
                 {archivedBeans.length === 0 ? <div className="text-center p-4 text-zinc-500 text-sm">No archived beans.</div> : archivedBeans.map(bean => (
                    <div key={bean.id} className="flex justify-between items-center p-3 bg-white/5 rounded-2xl border border-white/5">
                       <div><div className="font-bold text-white">{bean.name}</div><div className="text-xs text-zinc-500">{bean.roaster}</div></div>
                       <button onClick={() => onRestoreBean(bean.id)} className="bg-blue-500/20 text-blue-400 p-2 rounded-xl hover:bg-blue-500/30 transition-colors"><RotateCcw className="w-4 h-4" /></button>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      )}

      {activeTab === 'TRASH' && (
         <div className="space-y-6 animate-fade-in">
            {/* Deleted Beans */}
            <div className="bg-zinc-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white/10 overflow-hidden">
              <div className="p-6 border-b border-white/5 bg-gradient-to-r from-red-900/20 to-pink-900/10">
                 <div className="flex items-center gap-3 mb-1"><Trash2 className="w-6 h-6 text-red-400" /><h3 className="text-lg font-bold text-white">Deleted Beans</h3></div>
              </div>
              <div className="p-4 space-y-2">
                 {deletedBeans.length === 0 ? <div className="text-center p-4 text-zinc-500 text-sm">Empty.</div> : deletedBeans.map(bean => (
                    <div key={bean.id} className="flex justify-between items-center p-3 bg-white/5 rounded-2xl border border-white/5">
                       <div className="truncate pr-2"><div className="font-bold text-white truncate">{bean.name}</div><div className="text-xs text-zinc-500">{bean.roaster}</div></div>
                       <div className="flex gap-2 shrink-0">
                          <button onClick={() => onRestoreBean(bean.id)} className="bg-blue-500/20 text-blue-400 p-2 rounded-xl"><RotateCcw className="w-4 h-4" /></button>
                          <button onClick={() => onHardDeleteBean(bean.id)} className="bg-red-500/20 text-red-400 p-2 rounded-xl"><XOctagon className="w-4 h-4" /></button>
                       </div>
                    </div>
                 ))}
              </div>
            </div>

            {/* Deleted Logs */}
            <div className="bg-zinc-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white/10 overflow-hidden">
              <div className="p-6 border-b border-white/5 bg-gradient-to-r from-red-900/20 to-pink-900/10">
                 <div className="flex items-center gap-3 mb-1"><Trash2 className="w-6 h-6 text-red-400" /><h3 className="text-lg font-bold text-white">Deleted Logs</h3></div>
              </div>
              <div className="p-4 space-y-2">
                 {deletedLogs.length === 0 ? <div className="text-center p-4 text-zinc-500 text-sm">Empty.</div> : deletedLogs.map(log => (
                    <div key={log.id} className="flex justify-between items-center p-3 bg-white/5 rounded-2xl border border-white/5">
                       <div className="truncate pr-2">
                          <div className="font-bold text-white text-sm">{new Date(log.date).toLocaleDateString()}</div>
                          <div className="text-xs text-zinc-500">{log.method} - {log.dose}g</div>
                       </div>
                       <div className="flex gap-2 shrink-0">
                          <button onClick={() => onRestoreLog(log.id)} className="bg-blue-500/20 text-blue-400 p-2 rounded-xl"><RotateCcw className="w-4 h-4" /></button>
                          <button onClick={() => onHardDeleteLog(log.id)} className="bg-red-500/20 text-red-400 p-2 rounded-xl"><XOctagon className="w-4 h-4" /></button>
                       </div>
                    </div>
                 ))}
              </div>
            </div>
         </div>
      )}
    </div>
  );
};

export default Settings;
// Re-importing missing Icon used in Weapons tab
import { FlaskConical } from 'lucide-react';