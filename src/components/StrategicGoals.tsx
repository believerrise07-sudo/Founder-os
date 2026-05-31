import React, { useState, useMemo } from 'react';
import { StrategicGoal, CategoryType } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Target, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Percent, 
  Compass, 
  Clock, 
  Calendar, 
  Flame, 
  Briefcase, 
  Terminal, 
  Shield, 
  PackagePlus, 
  UserCheck 
} from 'lucide-react';

interface StrategicGoalsProps {
  goals: StrategicGoal[];
  onAddGoal: (goal: Omit<StrategicGoal, 'id' | 'userId' | 'completed'>) => void;
  onUpdateGoalProgress: (id: string, progress: number) => void;
  onToggleGoalComplete: (id: string) => void;
  onDeleteGoal: (id: string) => void;
}

export default function StrategicGoals({ 
  goals = [], 
  onAddGoal, 
  onUpdateGoalProgress, 
  onToggleGoalComplete, 
  onDeleteGoal 
}: StrategicGoalsProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('SaaS');
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState<number>(100);
  const [progress, setProgress] = useState<number>(0);
  const [deadline, setDeadline] = useState('2026-06-30');
  const [showAddForm, setShowAddForm] = useState(false);

  // Filter goals
  const activeCategoryGoals = useMemo(() => {
    return goals.filter(g => g.category === selectedCategory);
  }, [goals, selectedCategory]);

  // Compute category goal stats
  const categoryGoalStats = useMemo(() => {
    const stats: Record<CategoryType, { completed: number; total: number }> = {
      'SaaS': { completed: 0, total: 0 },
      'Agency': { completed: 0, total: 0 },
      'Deen Discipline': { completed: 0, total: 0 },
      'Digital Products': { completed: 0, total: 0 },
      'Personal': { completed: 0, total: 0 }
    };

    goals.forEach(g => {
      if (stats[g.category]) {
        stats[g.category].total++;
        if (g.completed) {
          stats[g.category].completed++;
        }
      }
    });

    return stats;
  }, [goals]);

  // Handle addition
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || target <= 0) return;

    onAddGoal({
      title: title.trim(),
      category: selectedCategory,
      target,
      progress: Math.min(progress, target),
      deadline
    });

    setTitle('');
    setTarget(100);
    setProgress(0);
    setShowAddForm(false);
  };

  const getCategoryTheme = (cat: CategoryType) => {
    switch (cat) {
      case 'SaaS': return { border: 'border-cyan-900/40', text: 'text-cyan-400', bg: 'bg-cyan-500/10', glow: 'shadow-cyan-500/10' };
      case 'Agency': return { border: 'border-indigo-900/40', text: 'text-indigo-400', bg: 'bg-indigo-500/10', glow: 'shadow-indigo-500/10' };
      case 'Deen Discipline': return { border: 'border-emerald-900/40', text: 'text-emerald-400', bg: 'bg-emerald-500/10', glow: 'shadow-emerald-500/10' };
      case 'Digital Products': return { border: 'border-pink-900/30', text: 'text-pink-400', bg: 'bg-pink-500/10', glow: 'shadow-pink-500/10' };
      case 'Personal': return { border: 'border-amber-900/30', text: 'text-amber-400', bg: 'bg-amber-500/10', glow: 'shadow-amber-500/10' };
    }
  };

  const getCategoryIcon = (cat: CategoryType, className = "w-4 h-4") => {
    switch (cat) {
      case 'SaaS': return <Terminal className={className} />;
      case 'Agency': return <Briefcase className={className} />;
      case 'Deen Discipline': return <Shield className={className} />;
      case 'Digital Products': return <PackagePlus className={className} />;
      case 'Personal': return <UserCheck className={className} />;
    }
  };

  return (
    <div className="space-y-6" id="strategic-goals-root">
      
      {/* Title section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-400" />
            Sovereign Strategic Goals
          </h2>
          <p className="text-xs text-neutral-400">Lock down quarterly business targets and operational landmarks. Clear major objectives for +350 XP premium rewards.</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex lg:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-medium rounded-xl border border-white/10 text-white bg-white/5 hover:bg-white/10 transition-all cursor-pointer shadow-md"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'Cancel Form' : 'Establish Strategic Goal'}
        </button>
      </div>

      {/* Grid of Sector Toggles */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5" id="goals-sector-tabs">
        {(['SaaS', 'Agency', 'Deen Discipline', 'Digital Products', 'Personal'] as CategoryType[]).map((cat) => {
          const isSelected = selectedCategory === cat;
          const theme = getCategoryTheme(cat);
          const stats = categoryGoalStats[cat];
          const completionPercentage = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
          
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between h-24 ${
                isSelected
                  ? `bg-white/10 border-indigo-500/50 ${theme.glow} shadow-lg shadow-indigo-500/5`
                  : 'bg-white/5 border-white/5 hover:bg-white/[0.08] hover:border-white/10'
              }`}
            >
              <div className="flex justify-between items-start w-full">
                <span className={`p-1.5 rounded-lg ${theme.bg} ${theme.text}`}>
                  {getCategoryIcon(cat, "w-4 h-4")}
                </span>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold">
                  {stats.completed}/{stats.total}
                </span>
              </div>
              
              <div className="mt-2 text-left">
                <div className={`text-[11px] font-sans font-bold tracking-tight ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                  {cat}
                </div>
                {/* completion progress line */}
                <div className="w-full h-1 bg-white/10 border border-white/5 rounded-full mt-1.5 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full transition-all duration-500" 
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Expanded Form to Add Goal */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div 
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              className="lg:col-span-12 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 shadow-xl shadow-black/20 overflow-hidden"
            >
              <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1.5 mb-4">
                <Target className="w-4 h-4 text-indigo-400" />
                DRAFT STRATEGIC TARGET FOR {selectedCategory.toUpperCase()}
              </h3>

              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-6 space-y-1.5">
                  <label className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Goal Title / Landmark Definition</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Launch pricing gates & convert 5 premium cohorts"
                    className="w-full bg-neutral-950/80 border border-neutral-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Target Metric Value</label>
                  <input
                    type="number"
                    value={target}
                    onChange={(e) => setTarget(Math.max(1, parseInt(e.target.value) || 0))}
                    className="w-full bg-neutral-950/80 border border-neutral-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500/60"
                    min={1}
                    required
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Current Progress Start</label>
                  <input
                    type="number"
                    value={progress}
                    onChange={(e) => setProgress(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-neutral-950/80 border border-neutral-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500/60"
                    min={0}
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">Landmark Deadline</label>
                  <input
                    type="text"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    placeholder="2026-06-30 or Q3 2026"
                    className="w-full bg-neutral-950/80 border border-neutral-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500/60"
                    required
                  />
                </div>

                <div className="md:col-span-12 flex justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs py-2.5 px-4 rounded-xl font-mono font-semibold transition-all cursor-pointer shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    Commit Landmark to Ledger
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Goals Grid List View */}
        <div className="lg:col-span-12 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 min-h-[350px] shadow-lg shadow-black/15">
          <div className="flex justify-between items-center pb-3 border-b border-white/5 mb-5">
            <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              Strategic Timeline Ledger: {selectedCategory} Goals
            </h3>
            <span className="text-[10px] font-mono text-slate-500">
              Active Targets: {activeCategoryGoals.length} Listed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence initial={false}>
              {activeCategoryGoals.map((goal) => {
                const percent = Math.min(Math.round((goal.progress / goal.target) * 100), 100);
                
                return (
                  <motion.div
                    key={goal.id}
                    initial={{ scale: 0.98, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.98, opacity: 0 }}
                    className={`bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-white/15 transition-all ${
                      goal.completed ? 'opacity-70 bg-indigo-950/5' : ''
                    }`}
                  >
                    {/* Header */}
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => onToggleGoalComplete(goal.id)}
                          className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                            goal.completed 
                              ? 'bg-indigo-500 border-indigo-400 text-white shadow shadow-indigo-505/20' 
                              : 'bg-white/5 border-white/10 hover:border-white/20'
                          }`}
                        >
                          {goal.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>

                        <div>
                          <h4 className={`text-xs font-sans font-semibold tracking-tight text-white select-text ${
                            goal.completed ? 'line-through text-slate-500' : ''
                          }`}>
                            {goal.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[9px] font-mono text-slate-500 flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-slate-600" />
                              Deadline: {goal.deadline}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Delete */}
                      <button
                        onClick={() => onDeleteGoal(goal.id)}
                        className="text-slate-600 hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Progress slider and stats */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                        <span>Metrics Accomplished: <strong className="text-white font-medium">{goal.progress}</strong> / {goal.target}</span>
                        <span className="text-indigo-400 font-bold">{percent}%</span>
                      </div>

                      {/* Real Progress Bar */}
                      <div className="w-full h-2 bg-neutral-950 border border-white/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full transition-all duration-300" 
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      {/* Interactive Progress Increment Slider (Only if not completed) */}
                      {!goal.completed && (
                        <div className="pt-2 flex items-center gap-3">
                          <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider shrink-0 mt-1">Telemetry Slide:</span>
                          <input 
                            type="range" 
                            min="0" 
                            max={goal.target} 
                            value={goal.progress}
                            onChange={(e) => onUpdateGoalProgress(goal.id, parseInt(e.target.value) || 0)}
                            className="w-full accent-indigo-500 h-1 bg-white/5 rounded-lg appearance-none cursor-ew-resize mt-1"
                          />
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {activeCategoryGoals.length === 0 && (
              <div className="md:col-span-2 flex flex-col items-center justify-center py-16 text-center">
                <span className="p-3.5 rounded-full bg-white/5 text-slate-500 mb-3 border border-white/5">
                  <Target className="w-6 h-6 text-indigo-400" />
                </span>
                <h4 className="text-xs font-semibold text-slate-400 mb-1">Landmark Vector Empty</h4>
                <p className="text-[10px] font-mono text-slate-500 max-w-sm leading-relaxed">
                  No active strategic goals committed for {selectedCategory} yet. Click "Establish Strategic Goal" above to instantiate major landmarks.
                </p>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
