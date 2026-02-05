import React, { useState } from 'react';
import { Bean } from '../types';
import { Plus, Coffee, Trash2, Droplet, Calendar, Archive, MapPin, Mountain, Tag, Clock, PenLine, X } from 'lucide-react';

interface BeanListProps {
  beans: Bean[];
  onAddBean: (bean: Bean) => void;
  onEditBean: (bean: Bean) => void;
  onDeleteBean: (id: string) => void;
  onToggleStatus: (id: string) => void;
}

// Custom Bean Icon
const BeanIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M12.0002 4.49902C9.5244 1.13904 4.31481 1.76997 2.45934 5.56475C0.32049 9.93922 2.37525 15.394 6.27546 18.0673C8.42337 19.5396 11.2312 19.832 12.0002 19.832C12.7692 19.832 15.5771 19.5396 17.725 18.0673C21.6252 15.394 23.6799 9.93922 21.5411 5.56475C19.6856 1.76997 14.476 1.13904 12.0002 4.49902ZM12.0002 18.156C11.5342 18.156 8.36109 17.5103 7.2185 16.6913C4.16235 14.5966 2.56488 10.2221 4.29824 6.67667C5.55621 4.10373 9.07402 3.86475 10.8242 6.09633L11.5434 7.01314C11.7766 7.3106 12.2238 7.3106 12.4571 7.01314L13.1763 6.09633C14.9265 3.86475 18.4442 4.10373 19.7022 6.67667C21.4356 10.2221 19.8381 14.5966 16.782 16.6913C15.6394 17.5103 12.4662 18.156 12.0002 18.156Z" />
  </svg>
);

const BeanList: React.FC<BeanListProps> = ({ beans, onAddBean, onEditBean, onDeleteBean, onToggleStatus }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCustomProcess, setIsCustomProcess] = useState(false);
  
  const [newBean, setNewBean] = useState<Partial<Bean>>({
    roaster: '',
    name: '',
    origin: '',
    process: 'Washed',
    variety: '',
    altitude: '',
    totalWeight: 250,
    remainingWeight: 250,
    roastDate: new Date().toISOString().split('T')[0],
    degasDays: 10,
    peakStartDay: 14,
    peakEndDay: 45,
    flavorNotes: '',
    rating: 0,
    notes: ''
  });

  const handleEditClick = (e: React.MouseEvent, bean: Bean) => {
    e.stopPropagation();
    setNewBean({ ...bean });
    setEditingId(bean.id);
    setIsAdding(true);
    const standardProcesses = ['Washed', 'Natural', 'Honey', 'Anaerobic', 'Experimental'];
    if (!standardProcesses.includes(bean.process)) {
      setIsCustomProcess(true);
    } else {
      setIsCustomProcess(false);
    }
  };

  const handleAddNewClick = () => {
    setNewBean({
      roaster: '',
      name: '',
      origin: '',
      process: 'Washed',
      variety: '',
      altitude: '',
      totalWeight: 250,
      remainingWeight: 250,
      roastDate: new Date().toISOString().split('T')[0],
      degasDays: 10,
      peakStartDay: 14,
      peakEndDay: 45,
      flavorNotes: '',
      rating: 0,
      notes: ''
    });
    setEditingId(null);
    setIsCustomProcess(false);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      const updatedBean: Bean = {
        ...newBean as Bean,
        id: editingId,
      };
      onEditBean(updatedBean);
    } else {
      const bean: Bean = {
        id: crypto.randomUUID(),
        ...newBean as any,
        remainingWeight: newBean.remainingWeight || newBean.totalWeight, 
        isActive: true,
        isDeleted: false
      };
      onAddBean(bean);
    }

    setIsAdding(false);
    setEditingId(null);
  };

  const getBeanAge = (dateStr: string) => {
    const roast = new Date(dateStr);
    const today = new Date();
    const diffTime = today.getTime() - roast.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  const getPeakStatus = (age: number, degas: number, start: number, end: number) => {
    if (age < degas) return { text: 'Fresh', color: 'text-blue-400', sub: `Resting (${degas - age}d left)` };
    if (age >= start && age <= end) return { text: 'Best', color: 'text-green-400 font-bold', sub: 'Peak Flavor' };
    if (age > end && age <= end + 7) return { text: 'Good', color: 'text-yellow-400', sub: 'Just Past Peak' };
    if (age > end + 7) return { text: 'Old', color: 'text-red-400', sub: 'Past Prime' };
    return { text: 'Ready', color: 'text-zinc-300', sub: 'Brewable' };
  };

  const displayedBeans = beans.filter(b => !b.isDeleted);

  if (isAdding) {
    return (
      <div className="p-6 bg-zinc-900/60 backdrop-blur-2xl rounded-[2rem] border border-white/10 animate-fade-in shadow-2xl relative z-10">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-900/50">
            <Coffee className="w-5 h-5 text-white" />
          </div>
          {editingId ? 'Edit Bean' : 'Add New Bean'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Form Content Omitted for brevity - same as before */}
          {/* Section 1: Identity */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest pl-1">Identity</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-400 ml-1">Roaster *</label>
                <input required type="text" className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder-zinc-600" 
                  value={newBean.roaster} onChange={e => setNewBean({...newBean, roaster: e.target.value})} placeholder="e.g. Onyx Coffee Lab" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-400 ml-1">Bean Name *</label>
                <input required type="text" className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder-zinc-600" 
                  value={newBean.name} onChange={e => setNewBean({...newBean, name: e.target.value})} placeholder="e.g. Ethiopia Yirgacheffe" />
              </div>
            </div>
          </div>

          {/* Section 2: Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest pl-1">Origin & Specs</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 md:col-span-1 space-y-1">
                <label className="text-xs font-medium text-zinc-400 ml-1">Origin *</label>
                <input required type="text" className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder-zinc-600" 
                  value={newBean.origin} onChange={e => setNewBean({...newBean, origin: e.target.value})} placeholder="Country/Region" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-400 ml-1">Variety</label>
                <input type="text" className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder-zinc-600" 
                  value={newBean.variety} onChange={e => setNewBean({...newBean, variety: e.target.value})} placeholder="e.g. Geisha" />
              </div>
              
              {/* Process */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-400 ml-1">Process</label>
                {isCustomProcess ? (
                   <div className="flex gap-2">
                     <input 
                       autoFocus
                       type="text" 
                       className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none"
                       value={newBean.process}
                       onChange={e => setNewBean({...newBean, process: e.target.value})}
                       placeholder="Enter process name"
                     />
                     <button 
                       type="button" 
                       onClick={() => { setIsCustomProcess(false); setNewBean({...newBean, process: 'Washed'}); }}
                       className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl px-3 text-zinc-400"
                     >
                       <X className="w-5 h-5" />
                     </button>
                   </div>
                ) : (
                  <div className="relative">
                    <select 
                      className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl outline-none appearance-none pr-10" 
                      value={newBean.process} 
                      onChange={e => setNewBean({...newBean, process: e.target.value})}
                    >
                      <option value="Washed">Washed</option>
                      <option value="Natural">Natural</option>
                      <option value="Honey">Honey</option>
                      <option value="Anaerobic">Anaerobic</option>
                      <option value="Experimental">Experimental</option>
                    </select>
                    <button 
                      type="button"
                      onClick={() => { setIsCustomProcess(true); setNewBean({...newBean, process: ''}); }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-1 rounded-md hover:bg-blue-500/20"
                    >
                      + Optional
                    </button>
                  </div>
                )}
              </div>

              <div className="col-span-2 md:col-span-1 space-y-1">
                <label className="text-xs font-medium text-zinc-400 ml-1">Altitude (masl)</label>
                <input type="text" className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder-zinc-600" 
                  value={newBean.altitude} onChange={e => setNewBean({...newBean, altitude: e.target.value})} placeholder="e.g. 2000" />
              </div>
            </div>
          </div>

          {/* Section 3: Inventory & Roast */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest pl-1">Inventory</h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="col-span-2 space-y-1">
                <label className="text-xs font-medium text-zinc-400 ml-1">Total Weight (g)</label>
                <input required type="number" className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-center font-mono" 
                  value={newBean.totalWeight} 
                  onChange={e => {
                      const val = Number(e.target.value);
                      setNewBean(prev => ({ 
                          ...prev, 
                          totalWeight: val,
                          remainingWeight: !editingId ? val : prev.remainingWeight 
                      }));
                  }} 
                />
              </div>
              <div className="col-span-2 space-y-1">
                 <label className="text-xs font-medium text-zinc-400 ml-1">Remaining (g)</label>
                 <input required type="number" className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-center font-mono" 
                  value={newBean.remainingWeight} 
                  onChange={e => setNewBean(prev => ({ ...prev, remainingWeight: Number(e.target.value) }))} 
                />
              </div>
            </div>
            
            <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-400 ml-1">Roast Date</label>
                <input required type="date" className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none" 
                  value={newBean.roastDate} onChange={e => setNewBean({...newBean, roastDate: e.target.value})} />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase ml-1">Degas</label>
                <input type="number" className="w-full p-3 bg-black/40 border border-white/5 text-white rounded-2xl text-center" 
                  value={newBean.degasDays} onChange={e => setNewBean({...newBean, degasDays: Number(e.target.value)})} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase ml-1">Peak Start</label>
                <input type="number" className="w-full p-3 bg-black/40 border border-white/5 text-white rounded-2xl text-center" 
                  value={newBean.peakStartDay} onChange={e => setNewBean({...newBean, peakStartDay: Number(e.target.value)})} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase ml-1">Peak End</label>
                <input type="number" className="w-full p-3 bg-black/40 border border-white/5 text-white rounded-2xl text-center" 
                  value={newBean.peakEndDay} onChange={e => setNewBean({...newBean, peakEndDay: Number(e.target.value)})} />
              </div>
            </div>
          </div>

          {/* Section 4: Notes & Rating */}
          <div className="space-y-4">
             <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest pl-1">Profile</h3>
             <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-400 ml-1">Taste Notes</label>
                <input type="text" className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder-zinc-600" 
                  value={newBean.flavorNotes} onChange={e => setNewBean({...newBean, flavorNotes: e.target.value})} placeholder="Separated by commas" />
             </div>
             
             {/* 10 Star Rating */}
             <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400 ml-1">Overall Rating (1-10)</label>
                <div className="flex flex-wrap gap-1 bg-black/40 p-3 rounded-2xl border border-white/5 justify-between">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map(star => (
                    <button 
                      key={star} 
                      type="button" 
                      onClick={() => setNewBean({...newBean, rating: star})} 
                      className={`w-6 h-6 flex items-center justify-center transition-all duration-200 ${newBean.rating && newBean.rating >= star ? 'text-yellow-400 scale-110' : 'text-zinc-700 hover:text-zinc-500'}`}
                    >
                      <span className="text-lg">★</span>
                    </button>
                  ))}
                </div>
                <div className="flex justify-between px-2">
                  <span className="text-[10px] text-zinc-600">Meh..</span>
                  <span className="text-[10px] text-zinc-600">Excellent</span>
                </div>
             </div>

             {/* Private Notes */}
             <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-400 ml-1">Private Notes (Not shown in preview)</label>
                <textarea 
                  rows={3}
                  className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder-zinc-600 resize-none" 
                  value={newBean.notes} 
                  onChange={e => setNewBean({...newBean, notes: e.target.value})} 
                  placeholder="Additional details, recipes, etc." 
                />
             </div>
          </div>

          <div className="flex gap-4 pt-4 border-t border-white/5">
            <button type="button" onClick={() => setIsAdding(false)} className="px-6 py-4 text-zinc-400 hover:bg-white/5 rounded-2xl transition-colors font-medium">Cancel</button>
            <button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold px-6 py-4 rounded-2xl hover:shadow-lg hover:shadow-blue-500/30 transition-all active:scale-95">
              {editingId ? 'Update Bean' : 'Save Bean'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8 relative z-10">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Inventory</h2>
          <p className="text-blue-400/80 text-sm font-medium mt-1">Manage your coffee collection</p>
        </div>
        <button onClick={handleAddNewClick} className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/10 text-white px-5 py-3 rounded-full hover:bg-white/20 transition-all font-medium active:scale-95">
          <Plus className="w-5 h-5" /> <span className="hidden md:inline">Add Bean</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {displayedBeans.map(bean => {
          const age = getBeanAge(bean.roastDate);
          const peakStatus = getPeakStatus(age, bean.degasDays, bean.peakStartDay || 14, bean.peakEndDay || 45);
          const percentLeft = Math.max(0, Math.min(100, (bean.remainingWeight / bean.totalWeight) * 100));

          return (
            <div key={bean.id} className={`group relative overflow-hidden rounded-[2.5rem] p-1 transition-all duration-300 ${!bean.isActive ? 'opacity-60 grayscale' : ''}`}>
              {/* Glass Card Background */}
              <div className="absolute inset-0 bg-zinc-900/60 backdrop-blur-xl border border-white/10 rounded-[2.5rem] shadow-2xl"></div>
              
              <div className="relative p-6 space-y-6">
                
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                       <span className="text-[10px] font-bold tracking-widest text-blue-300 uppercase bg-blue-500/20 px-3 py-1 rounded-full border border-blue-500/20">
                         {bean.roaster}
                       </span>
                    </div>
                    <h3 className="text-2xl font-bold text-white leading-tight">{bean.name}</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-zinc-400 mt-1">
                      <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-zinc-500" /> {bean.origin}</span>
                      {bean.variety && (
                         <span className="flex items-center gap-1.5 bg-zinc-800/50 px-2 py-0.5 rounded-md border border-white/5">
                           <BeanIcon className="w-3.5 h-3.5 text-amber-400" /> 
                           <span className="text-zinc-300">{bean.variety}</span>
                         </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end">
                    {bean.rating ? (
                       <div className="flex items-center gap-1 bg-yellow-500/10 px-2 py-1 rounded-lg border border-yellow-500/20 mb-2">
                         <span className="text-yellow-400 text-xs font-bold">★</span>
                         <span className="text-yellow-100 text-xs font-bold">{bean.rating}<span className="text-yellow-500/50">/10</span></span>
                       </div>
                    ) : null}
                    <div className="text-right">
                       <div className="text-3xl font-bold text-white">{age}<span className="text-sm font-medium text-zinc-500 ml-1">days</span></div>
                       <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Age</div>
                    </div>
                  </div>
                </div>

                {/* Details Grid - Omitted for brevity but assumed present */}
                <div className="grid grid-cols-2 gap-3">
                   <div className="bg-black/20 p-3 rounded-2xl border border-white/5 flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-1">
                        <Droplet className="w-3.5 h-3.5 text-blue-400" />
                        <span className="text-xs text-zinc-400 uppercase tracking-wide">Process</span>
                      </div>
                      <span className="text-sm font-medium text-zinc-200">{bean.process}</span>
                   </div>
                   <div className={`p-3 rounded-2xl border flex flex-col justify-center ${peakStatus.text === 'Best' ? 'bg-green-500/10 border-green-500/20' : 'bg-black/20 border-white/5'}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className={`w-3.5 h-3.5 ${peakStatus.color.split(' ')[0]}`} />
                        <span className="text-xs text-zinc-400 uppercase tracking-wide">Status</span>
                      </div>
                      <span className={`text-sm font-medium ${peakStatus.color}`}>{peakStatus.text}</span>
                      <span className="text-[10px] text-zinc-500">{peakStatus.sub}</span>
                   </div>
                </div>

                 {/* Flavor Tags */}
                 {bean.flavorNotes && (
                   <div className="flex flex-wrap gap-2">
                     {bean.flavorNotes.split(',').map((note, i) => (
                       <span key={i} className="px-3 py-1.5 bg-white/5 text-zinc-300 text-xs font-medium rounded-full border border-white/10">
                         {note.trim()}
                       </span>
                     ))}
                   </div>
                 )}

                 {/* Inventory Slider */}
                 <div className="space-y-2 pt-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-zinc-500 uppercase tracking-wide">Remaining Stock</span>
                      <span className="text-white">{bean.remainingWeight}g <span className="text-zinc-600">/ {bean.totalWeight}g</span></span>
                    </div>
                    <div className="w-full bg-black/40 rounded-full h-2 overflow-hidden border border-white/5">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(59,130,246,0.5)] ${percentLeft < 20 ? 'bg-red-500' : 'bg-blue-500'}`} 
                        style={{ width: `${percentLeft}%` }}
                      ></div>
                    </div>
                 </div>

                 {/* Footer Actions */}
                 <div className="flex justify-between items-center pt-4 border-t border-white/5">
                    <div className="flex items-center gap-1.5 text-zinc-500">
                       <Calendar className="w-4 h-4" /> 
                       <span className="font-bold text-sm text-zinc-300">Roasted: {new Date(bean.roastDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex gap-3">
                      <button onClick={(e) => { e.stopPropagation(); onToggleStatus(bean.id); }} className="text-zinc-500 hover:text-white transition-colors" title={bean.isActive ? "Archive" : "Re-activate"}>
                        <Archive className="w-5 h-5" />
                      </button>
                      <button onClick={(e) => handleEditClick(e, bean)} className="text-zinc-500 hover:text-blue-400 transition-colors" title="Edit">
                        <PenLine className="w-5 h-5" />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); onDeleteBean(bean.id); }} className="text-zinc-500 hover:text-red-400 transition-colors" title="Move to Trash">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                 </div>
              </div>
            </div>
          );
        })}
        {displayedBeans.length === 0 && (
          <div className="text-center py-24 bg-white/5 backdrop-blur-md rounded-[3rem] border border-white/5 border-dashed">
            <div className="bg-blue-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Coffee className="w-10 h-10 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Inventory Empty</h3>
            <p className="text-zinc-500 max-w-xs mx-auto">Add your first bag to start the journey.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BeanList;