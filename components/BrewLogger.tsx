import React, { useState, useEffect } from 'react';
import { Bean, BrewLog, BrewMethod } from '../types';
import { getBaristaAdvice } from '../services/geminiService';
import { Timer, Scale, Brain, Loader2, Sparkles, Thermometer, FlaskConical, Droplet, Star, Settings2, Plus, X } from 'lucide-react';

interface BrewLoggerProps {
  activeBeans: Bean[];
  onAddLog: (log: BrewLog) => void;
  onCancel: () => void;
  grinders: string[];
  methods: string[];
  initialLog?: BrewLog | null; // For Edit Mode
}

const BrewLogger: React.FC<BrewLoggerProps> = ({ activeBeans, onAddLog, onCancel, grinders, methods, initialLog }) => {
  const [selectedBeanId, setSelectedBeanId] = useState<string>(initialLog?.beanId || activeBeans[0]?.id || '');
  const [method, setMethod] = useState<string>(initialLog?.method || methods[0] || BrewMethod.POUROVER);
  const [dose, setDose] = useState<number>(initialLog?.dose || 15);
  const [yieldAmount, setYieldAmount] = useState<number>(initialLog?.yield || 250);
  const [ratio, setRatio] = useState<number>(16.7); // Calculated as Yield / Dose
  const [timeMinutes, setTimeMinutes] = useState<number>(initialLog ? Math.floor(initialLog.timeSeconds / 60) : 2);
  const [timeSeconds, setTimeSeconds] = useState<number>(initialLog ? initialLog.timeSeconds % 60 : 30);
  const [temperature, setTemperature] = useState<number>(initialLog?.temperature || 92);
  const [grinder, setGrinder] = useState<string>(initialLog?.grinder || grinders[0] || '');
  const [grind, setGrind] = useState<string>(initialLog?.grindSetting || 'Medium');
  const [rating, setRating] = useState<number>(initialLog?.rating || 5);
  const [notes, setNotes] = useState<string>(initialLog?.tastingNotes || '');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string | null>(initialLog?.aiAdvice || null);

  // Initialize Ratio on mount or if initialLog exists
  useEffect(() => {
    if (dose > 0 && yieldAmount > 0) {
      setRatio(Number((yieldAmount / dose).toFixed(1)));
    }
  }, []); // Run once

  useEffect(() => {
    if (activeBeans.length > 0 && !selectedBeanId) {
      setSelectedBeanId(activeBeans[0].id);
    }
  }, [activeBeans, selectedBeanId]);

  // Handle Logic for Dose/Yield/Ratio changes
  
  const handleDoseChange = (newDose: number) => {
    setDose(newDose);
    // Keep ratio constant, update yield
    setYieldAmount(Math.round(newDose * ratio));
  };

  const handleYieldChange = (newYield: number) => {
    setYieldAmount(newYield);
    // Update ratio
    if (dose > 0) setRatio(Number((newYield / dose).toFixed(1)));
  };

  const handleRatioChange = (newRatio: number) => {
    setRatio(newRatio);
    // Update yield
    setYieldAmount(Math.round(dose * newRatio));
  };

  const handleGetAdvice = async () => {
    const bean = activeBeans.find(b => b.id === selectedBeanId);
    if (!bean) return;

    setIsAnalyzing(true);
    const log: Partial<BrewLog> = {
      method, dose, yield: yieldAmount, 
      timeSeconds: (timeMinutes * 60) + timeSeconds, 
      temperature, grindSetting: grind, rating, tastingNotes: notes
    };

    const advice = await getBaristaAdvice(bean, log);
    setAiAdvice(advice);
    setIsAnalyzing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBeanId) return;

    const newLog: BrewLog = {
      id: initialLog?.id || crypto.randomUUID(),
      beanId: selectedBeanId,
      date: initialLog?.date || new Date().toISOString(),
      method,
      grinder,
      dose,
      yield: yieldAmount,
      timeSeconds: (timeMinutes * 60) + timeSeconds,
      temperature,
      grindSetting: grind,
      rating,
      tastingNotes: notes,
      aiAdvice: aiAdvice || undefined,
      isDeleted: false
    };

    onAddLog(newLog);
  };

  if (activeBeans.length === 0 && !initialLog) {
    return (
      <div className="text-center p-12 bg-zinc-900/50 rounded-3xl backdrop-blur-md border border-white/5">
        <p className="text-zinc-400 mb-6">No beans in inventory to brew.</p>
        <button onClick={onCancel} className="text-blue-400 font-bold hover:text-blue-300 transition-colors">Go Back</button>
      </div>
    );
  }

  // Ensure selected bean is in list (even if deleted/archived, if editing)
  const isBeanAvailable = activeBeans.some(b => b.id === selectedBeanId);
  
  return (
    <div className="max-w-2xl mx-auto relative z-10">
      <div className="bg-zinc-900/60 backdrop-blur-xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/10">
        <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 p-8 flex justify-between items-center border-b border-white/5">
          <h2 className="text-3xl font-bold flex items-center gap-3 text-white">
            <div className="bg-blue-600 p-2.5 rounded-2xl shadow-lg shadow-blue-500/30">
               <FlaskConical className="w-6 h-6 text-white" /> 
            </div>
            {initialLog ? 'Edit Brew' : 'New Brew'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          {/* Bean Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-blue-400 uppercase tracking-widest ml-1">Select Bean</label>
            <div className="relative">
              <select 
                value={selectedBeanId} 
                onChange={e => setSelectedBeanId(e.target.value)}
                disabled={!!initialLog} // Disable changing bean if editing
                className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-medium appearance-none"
              >
                 {!isBeanAvailable && initialLog && <option value={selectedBeanId}>Unknown/Archived Bean</option>}
                {activeBeans.map(bean => (
                  <option key={bean.id} value={bean.id}>
                    {bean.name} ({bean.remainingWeight}g)
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">▼</div>
            </div>
          </div>

          {/* Row 1: Method & Ratio */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            <div className="space-y-2 flex-1 flex flex-col">
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Method</label>
              <div className="relative h-14 w-full">
                <select 
                  value={method} 
                  onChange={e => setMethod(e.target.value)}
                  className="w-full h-full px-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
                >
                  {methods.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">▼</div>
              </div>
            </div>

            <div className="space-y-2 flex-1 flex flex-col">
               <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Ratio</label>
               <div className="flex items-center gap-2 bg-black/40 border border-white/5 rounded-2xl px-4 h-14 w-full overflow-hidden">
                 <span className="text-zinc-500 font-bold whitespace-nowrap">1 :</span>
                 <input 
                  type="number" step="0.1"
                  value={ratio} 
                  onChange={e => handleRatioChange(parseFloat(e.target.value))}
                  className="w-full bg-transparent text-white outline-none font-bold h-full"
                />
              </div>
            </div>
          </div>
            
          {/* Row 2: Grinder & Grind Size */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Grinder</label>
              <div className="relative">
                <select 
                  value={grinder} 
                  onChange={e => setGrinder(e.target.value)}
                  className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
                >
                  <option value="" disabled>Select Grinder</option>
                  {grinders.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">▼</div>
              </div>
            </div>

             <div className="space-y-2">
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Grind Size</label>
                <div className="flex items-center gap-2 bg-black/40 border border-white/5 rounded-2xl p-4">
                   <Settings2 className="w-5 h-5 text-zinc-500" />
                   <input 
                    type="text" 
                    value={grind} 
                    onChange={e => setGrind(e.target.value)}
                    placeholder="e.g. 20 clicks"
                    className="w-full bg-transparent text-white outline-none placeholder-zinc-600"
                  />
                </div>
              </div>
          </div>

          {/* Vital Stats Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-black/20 p-4 rounded-3xl border border-white/5 text-center">
              <label className="block text-[10px] font-bold text-zinc-500 mb-2 uppercase flex items-center justify-center gap-1">
                <Scale className="w-3 h-3" /> Dose (g)
              </label>
              <input 
                type="number" step="0.1"
                value={dose} 
                onChange={e => handleDoseChange(parseFloat(e.target.value))}
                className="w-full bg-transparent text-center font-bold text-2xl text-white outline-none"
              />
            </div>
            <div className="bg-black/20 p-4 rounded-3xl border border-white/5 text-center">
              <label className="block text-[10px] font-bold text-zinc-500 mb-2 uppercase flex items-center justify-center gap-1">
                <Droplet className="w-3 h-3" /> Yield (ml)
              </label>
              <input 
                type="number" step="1"
                value={yieldAmount} 
                onChange={e => handleYieldChange(parseFloat(e.target.value))}
                className="w-full bg-transparent text-center font-bold text-2xl text-white outline-none"
              />
            </div>
            <div className="bg-black/20 p-4 rounded-3xl border border-white/5 text-center">
              <label className="block text-[10px] font-bold text-zinc-500 mb-2 uppercase flex items-center justify-center gap-1">
                <Thermometer className="w-3 h-3" /> Temp (°C)
              </label>
              <input 
                type="number" 
                value={temperature} 
                onChange={e => setTemperature(parseFloat(e.target.value))}
                className="w-full bg-transparent text-center font-bold text-2xl text-white outline-none"
              />
            </div>
          </div>

          {/* Time */}
          <div className="bg-black/20 p-6 rounded-3xl border border-white/5">
            <label className="block text-xs font-bold text-zinc-500 mb-4 uppercase flex items-center gap-2">
              <Timer className="w-4 h-4 text-blue-500" /> Brew Time
            </label>
            <div className="flex gap-4 items-end justify-center">
              <div className="flex flex-col items-center">
                <input 
                  type="number" 
                  value={timeMinutes} 
                  onChange={e => setTimeMinutes(Number(e.target.value))}
                  className="w-20 bg-transparent border-b-2 border-zinc-700 text-white text-4xl font-light text-center outline-none focus:border-blue-500 transition-colors"
                />
                <span className="text-xs text-zinc-500 mt-2 font-medium uppercase">Min</span>
              </div>
              <span className="text-4xl text-zinc-600 mb-8">:</span>
              <div className="flex flex-col items-center">
                <input 
                  type="number" 
                  value={timeSeconds} 
                  onChange={e => setTimeSeconds(Number(e.target.value))}
                  className="w-20 bg-transparent border-b-2 border-zinc-700 text-white text-4xl font-light text-center outline-none focus:border-blue-500 transition-colors"
                />
                <span className="text-xs text-zinc-500 mt-2 font-medium uppercase">Sec</span>
              </div>
            </div>
          </div>

          {/* Review Section */}
          <div className="space-y-6 pt-4">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Tasting Notes</label>
              <textarea 
                rows={3}
                value={notes} 
                onChange={e => setNotes(e.target.value)}
                placeholder="Flavor profile..."
                className="w-full p-4 bg-black/40 border border-white/5 text-white rounded-3xl focus:ring-2 focus:ring-blue-500 outline-none placeholder-zinc-600 resize-none"
              />
            </div>
            
            <div className="bg-black/20 p-4 rounded-3xl border border-white/5">
              <div className="flex justify-between items-center mb-3 px-2">
                <span className="text-xs font-bold text-zinc-400 uppercase">Rating</span>
                <span className="text-xl font-bold text-yellow-400">{rating}<span className="text-sm text-zinc-600">/10</span></span>
              </div>
              {/* 10 Star Rating for Log */}
              <div className="flex flex-wrap justify-between gap-1">
                {Array.from({ length: 10 }, (_, i) => i + 1).map(star => (
                  <button 
                    key={star} 
                    type="button"
                    onClick={() => setRating(star)}
                    className={`p-1 transition-all ${rating >= star ? 'scale-110' : 'opacity-30 hover:opacity-100'}`}
                  >
                    <Star className={`w-6 h-6 ${rating >= star ? 'fill-yellow-400 text-yellow-400' : 'text-zinc-400'}`} />
                  </button>
                ))}
              </div>
            </div>

            {/* AI Advisor Button */}
            {!aiAdvice ? (
              <button 
                type="button" 
                onClick={handleGetAdvice}
                disabled={isAnalyzing || !notes}
                className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl border transition-all font-medium ${
                  !notes 
                    ? 'border-white/5 bg-white/5 text-zinc-500 cursor-not-allowed' 
                    : 'border-blue-500/20 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20 shadow-lg shadow-blue-900/20'
                }`}
              >
                {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                {isAnalyzing ? "Analyzing..." : "Ask AI Barista"}
              </button>
            ) : (
              <div className="bg-gradient-to-br from-blue-900/40 to-purple-900/40 border border-blue-500/30 p-6 rounded-3xl animate-fade-in relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                   <Brain className="w-24 h-24 text-white" />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-5 h-5 text-blue-300" />
                    <h4 className="font-bold text-blue-200 text-sm uppercase tracking-wide">Barista AI Feedback</h4>
                  </div>
                  <p className="text-blue-100 text-sm leading-relaxed">{aiAdvice}</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-4 border-t border-white/5">
            <button type="button" onClick={onCancel} className="px-8 py-4 text-zinc-400 font-bold hover:bg-white/5 rounded-2xl transition-colors">
              Cancel
            </button>
            <button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold py-4 rounded-2xl hover:shadow-lg hover:shadow-blue-500/40 transition-all transform active:scale-95">
              {initialLog ? 'Update Log' : 'Save Brew'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BrewLogger;