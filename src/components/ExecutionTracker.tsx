import React, { useState, useMemo } from 'react';
import { Task, CategoryType } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Briefcase, Terminal, Shield, PackagePlus, UserCheck, Plus, CheckCircle, Circle, Trash2, CalendarCheck, HelpCircle } from 'lucide-react';

interface ExecutionTrackerProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id' | 'userId' | 'date'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export default function ExecutionTracker({ tasks, onAddTask, onToggleTask, onDeleteTask }: ExecutionTrackerProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('SaaS');
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');

  // Today's date YYYY-MM-DD
  const todayStr = useMemo(() => {
    return "2026-05-31"; 
  }, []);

  // Filter tasks to show only today's tasks for that category
  const activeTasks = useMemo(() => {
    return tasks.filter(t => t.date === todayStr && t.category === selectedCategory);
  }, [tasks, selectedCategory, todayStr]);

  // Compute stats for today
  const categoryStats = useMemo(() => {
    const stats: Record<CategoryType, { completed: number; total: number }> = {
      'SaaS': { completed: 0, total: 0 },
      'Agency': { completed: 0, total: 0 },
      'Digital Products': { completed: 0, total: 0 },
      'Deen Discipline': { completed: 0, total: 0 },
      'Personal': { completed: 0, total: 0 }
    };
    
    tasks.filter(t => t.date === todayStr).forEach(t => {
      if (stats[t.category]) {
        stats[t.category].total++;
        if (t.completed) {
          stats[t.category].completed++;
        }
      }
    });

    return stats;
  }, [tasks, todayStr]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Proportional XP rewarding
    let xpReward = 100;
    if (difficulty === 'easy') xpReward = 50;
    if (difficulty === 'hard') xpReward = 150;

    onAddTask({
      title: title.trim(),
      category: selectedCategory,
      completed: false,
      difficulty,
      xpReward
    });

    // Reset fields
    setTitle('');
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

  const activeTheme = getCategoryTheme(selectedCategory);

  return (
    <div className="space-y-6" id="execution-tracker-root">
      
      {/* Category Tabs Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Daily Execution Tracker</h2>
          <p className="text-xs text-neutral-400">Lock down mission-critical sprints categorized by operational sectors.</p>
        </div>
        
        {/* Date tracker badge */}
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-indigo-400 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 uppercase tracking-wider self-start md:self-auto shadow-sm">
          <CalendarCheck className="w-3.5 h-3.5" />
          <span>Operational Block: {todayStr}</span>
        </div>
      </div>

      {/* Grid of Sector Toggles */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5" id="sector-tabs">
        {(['SaaS', 'Agency', 'Deen Discipline', 'Digital Products', 'Personal'] as CategoryType[]).map((cat) => {
          const isSelected = selectedCategory === cat;
          const theme = getCategoryTheme(cat);
          const stats = categoryStats[cat];
          const completionPercentage = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
          
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer relative group flex flex-col justify-between h-24 ${
                isSelected
                  ? `bg-white/10 border-indigo-500/50 ${theme.glow} shadow-lg shadow-indigo-500/5`
                  : 'bg-white/5 border-white/5 hover:bg-white/[0.08] hover:border-white/10'
              }`}
            >
              <div className="flex justify-between items-start w-full">
                <span className={`p-1.5 rounded-lg ${theme.bg} ${theme.text}`}>
                  {getCategoryIcon(cat, "w-4 h-4")}
                </span>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-medium">
                  {stats.completed}/{stats.total}
                </span>
              </div>
              
              <div className="mt-2 text-left">
                <div className={`text-[11px] font-sans font-semibold tracking-tight ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                  {cat}
                </div>
                {/* completion progress index indicator line */}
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
        
        {/* Left Column: Create task */}
        <div className="lg:col-span-4 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 space-y-4 shadow-lg shadow-black/10">
          <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
            {getCategoryIcon(selectedCategory, "w-4 h-4 text-indigo-400")}
            Seed Action for {selectedCategory}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-slate-550 text-slate-450 text-slate-500 uppercase">Action Description</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Audit database query latency values..."
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:bg-white/10 transition-all text-xs"
                maxLength={80}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-slate-550 text-slate-450 text-slate-500 uppercase block">Impact Difficulty Matrix</label>
              <div className="grid grid-cols-3 gap-2">
                {(['easy', 'medium', 'hard'] as const).map((diff) => {
                  const activeDiff = difficulty === diff;
                  return (
                    <button
                      type="button"
                      key={diff}
                      onClick={() => setDifficulty(diff)}
                      className={`py-1.5 px-2 rounded-xl text-[10px] font-mono uppercase tracking-wider border transition-all cursor-pointer ${
                        activeDiff
                          ? 'bg-white/10 border-indigo-500/50 text-indigo-400 font-bold'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {diff}
                      <span className="block text-[8px] opacity-75 font-normal">
                        {diff === 'easy' ? '+50 XP' : diff === 'medium' ? '+100 XP' : '+150 XP'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 bg-white/10 border border-white/15 hover:bg-white/15 hover:border-white/25 text-white text-xs py-2.5 px-3 rounded-xl font-mono font-semibold transition-all cursor-pointer shadow-md shadow-black/10"
              id="add-action-btn"
            >
              <Plus className="w-4 h-4" />
              Commit Area Action
            </button>
          </form>

          <div className="pt-3 border-t border-white/5 text-[10px] font-mono text-slate-500 flex items-start gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 shrink-0 text-indigo-500/70" />
            <span>Completing difficult tasks increases Level and helps unlock sovereign founder credentials faster.</span>
          </div>
        </div>

        {/* Right Column: Actions queue */}
        <div className="lg:col-span-8 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 min-h-[300px] flex flex-col justify-between shadow-lg shadow-black/10">
          <div>
            <div className="flex justify-between items-center pb-3 border-b border-white/5 mb-4 h-8">
              <h4 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                Sovereign Task Operations Queue
              </h4>
              <span className="text-[10px] font-mono text-slate-500">
                Today: {activeTasks.length} queued
              </span>
            </div>

            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {activeTasks.map((task) => {
                  return (
                    <motion.div
                      key={task.id}
                      initial={{ scale: 0.98, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.98, opacity: 0 }}
                      className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                        task.completed 
                          ? 'bg-emerald-950/10 border-emerald-950/40 text-slate-500 font-medium' 
                          : 'bg-white/5 border-white/10 hover:border-white/15 text-slate-200 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0 pr-2">
                        {/* Interactive toggle block */}
                        <button
                          onClick={() => onToggleTask(task.id)}
                          className="text-slate-400 hover:text-indigo-400 transition-colors focus:outline-none shrink-0 cursor-pointer"
                        >
                          {task.completed ? (
                            <CheckCircle className="w-5 h-5 text-emerald-500 animate-pulse" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-600" />
                          )}
                        </button>
                        
                        <div className="min-w-0 truncate">
                          <span className={`text-xs block truncate ${task.completed ? 'line-through text-slate-555 text-slate-500' : 'text-slate-200'}`}>
                            {task.title}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`px-2 py-0.5 rounded-xl text-[8px] font-mono uppercase tracking-wider font-bold border h-4 flex items-center justify-center ${
                          task.difficulty === 'hard' 
                            ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                            : (task.difficulty === 'medium' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' : 'bg-white/5 border-white/10 text-slate-400')
                        }`}>
                          {task.difficulty}
                        </span>

                        <span className="text-[9px] font-mono bg-white/5 border border-white/5 rounded-xl px-2 py-0.5 text-slate-400">
                          {task.xpReward} XP
                        </span>

                        <button
                          onClick={() => onDeleteTask(task.id)}
                          className="text-slate-500 hover:text-red-450 hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {activeTasks.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <span className={`p-3 rounded-full bg-white/5 text-slate-400 mb-3 border border-white/5 ${activeTheme?.text}`}>
                    {getCategoryIcon(selectedCategory, "w-6 h-6")}
                  </span>
                  <h4 className="text-xs font-semibold text-slate-400 mb-1">Queue Vacuum Detected</h4>
                  <p className="text-[10px] font-mono text-slate-550 text-slate-500 max-w-xs leading-relaxed">No active operations loaded for {selectedCategory} today. Commit a task above to trigger focus tracking.</p>
                </div>
              )}
            </div>
          </div>

          {activeTasks.length > 0 && (
            <div className="pt-4 border-t border-white/5 flex justify-between items-center text-[10px] font-mono text-slate-500">
              <span>ACTIVE SECTOR: {selectedCategory.toUpperCase()}</span>
              <span>SUCCESS RATE TODAY: {
                Math.round((activeTasks.filter(t => t.completed).length / activeTasks.length) * 100)
              }%</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
