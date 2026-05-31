import React, { useState, useMemo } from 'react';
import { Habit } from '../types';
import { motion } from 'motion/react';
import { Flame, Check, X, Plus, Calendar, FlameKindling, Trash2, Award, Sparkles } from 'lucide-react';

interface HabitTrackerProps {
  habits: Habit[];
  onAddHabit: (habit: Omit<Habit, 'id' | 'userId' | 'currentStreak' | 'bestStreak' | 'history' | 'createdAt'>) => void;
  onToggleHabitDay: (id: string, date: string) => void;
  onDeleteHabit: (id: string) => void;
}

export default function HabitTracker({ habits, onAddHabit, onToggleHabitDay, onDeleteHabit }: HabitTrackerProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [freq, setFreq] = useState<'daily' | 'weekly'>('daily');

  const todayStr = "2026-05-31";

  // Generate lists of dates for the last 7 days (including today) to let the founder log historical checks easily
  const last7Days = useMemo(() => {
    const today = new Date(todayStr);
    const dates: Array<{ dateStr: string; dayLabel: string; isToday: boolean }> = [];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('en-US', { weekday: 'narrow' });
      dates.push({
        dateStr,
        dayLabel,
        isToday: i === 0
      });
    }
    return dates;
  }, [todayStr]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddHabit({
      title: title.trim(),
      description: description.trim(),
      freq
    });

    setTitle('');
    setDescription('');
  };

  // Helper to calculate completion stats for a single habit
  const getHabitStats = (habit: Habit) => {
    const historyEntries = Object.entries(habit.history || {});
    const totalDays = historyEntries.length;
    const completedCount = historyEntries.filter(([_, val]) => val === true).length;
    
    const rate = totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;
    return {
      rate,
      totalDays,
      completedCount
    };
  };

  return (
    <div className="space-y-6" id="habit-tracker-root">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Habit Streaks & Discipline Matrix</h2>
          <p className="text-xs text-neutral-400">Track structural daily rituals. Keep streaks alive to unlock achievements and level up.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Add habit */}
        <div className="lg:col-span-4 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 space-y-4 shadow-lg shadow-black/10">
          <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
            <FlameKindling className="w-4 h-4 text-orange-400" />
            Establish Discipline Contract
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-slate-500 uppercase">Habit Name</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 3 Hours Blocked Deep Work"
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:bg-white/10 transition-all text-xs"
                maxLength={40}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-slate-500 uppercase">Purpose/Contract</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Block all incoming devices, single-task executive sprints"
                className="w-full h-16 bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:bg-white/10 transition-all text-xs resize-none"
                maxLength={100}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-slate-500 uppercase block">Discipline Frequency</label>
              <div className="flex gap-2">
                {(['daily', 'weekly'] as const).map((frequency) => {
                  return (
                    <button
                      type="button"
                      key={frequency}
                      onClick={() => setFreq(frequency)}
                      className={`flex-1 py-2 rounded-xl text-[10px] font-mono uppercase tracking-wider border transition-all cursor-pointer ${
                        freq === frequency
                          ? 'bg-white/10 border-indigo-500/50 text-indigo-400 font-bold'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {frequency}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 bg-white/10 border border-white/15 hover:bg-white/15 hover:border-white/25 text-white text-xs py-2.5 px-3 rounded-xl font-mono font-semibold transition-all cursor-pointer shadow-md shadow-black/10"
              id="establish-habit-btn"
            >
              <Plus className="w-4 h-4" />
              Bind Corporate Contract
            </button>
          </form>
        </div>

        {/* Right column: Habits dashboard table list */}
        <div className="lg:col-span-8 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 shadow-lg shadow-black/10" id="habits-list-card">
          <div className="flex justify-between items-center pb-3 border-b border-white/5 mb-5">
            <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              Structural Habit Ledger
            </h3>
            <span className="text-[10px] font-mono text-slate-500 uppercase">Interactive checkboard</span>
          </div>

          <div className="space-y-4">
            {habits.map((habit) => {
              const stats = getHabitStats(habit);
              return (
                <div 
                  key={habit.id}
                  className="bg-white/5 border border-white/10 rounded-2xl p-4.5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:bg-white/[0.08] hover:border-white/15 shadow-sm"
                >
                  
                  {/* Left Metadata */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-white tracking-tight truncate">{habit.title}</h4>
                      <span className="text-[8px] font-mono font-bold uppercase py-0.5 px-1.5 rounded bg-white/5 border border-white/10 text-slate-400 h-4 flex items-center">
                        {habit.freq}
                      </span>
                    </div>
                    {habit.description && (
                      <p className="text-slate-500 text-xs mt-0.5 max-w-sm truncate select-text">{habit.description}</p>
                    )}

                    {/* Stats Summary */}
                    <div className="flex items-center gap-4 mt-2.5 text-[10px] font-mono text-slate-500">
                      <div className="flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-orange-500" />
                        <span>Streak: <strong className="text-slate-350 text-white">{habit.currentStreak}d</strong> (Max: {habit.bestStreak}d)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Success Rate: <strong className="text-indigo-400">{stats.rate}%</strong> ({stats.completedCount}/{stats.totalDays})</span>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Date Matrix Grid Checklist */}
                  <div className="flex justify-between items-center gap-3">
                    <div className="flex items-center gap-2">
                      {last7Days.map(({ dateStr, dayLabel, isToday }) => {
                        const checked = habit.history[dateStr] === true;
                        
                        return (
                          <div key={dateStr} className="flex flex-col items-center">
                            <span className={`text-[9px] font-mono mb-1 ${isToday ? 'text-indigo-400 font-bold' : 'text-slate-550 text-slate-550 text-slate-500'}`}>
                              {dayLabel}
                            </span>
                            
                            {/* Tap cell */}
                            <button
                              onClick={() => onToggleHabitDay(habit.id, dateStr)}
                              className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                                checked 
                                  ? 'bg-orange-500/20 border-orange-500/50 text-orange-400 shadow-sm shadow-orange-500/10' 
                                  : 'bg-white/5 border-white/10 hover:border-white/15 text-slate-600'
                              }`}
                              title={`${habit.title} on ${dateStr}`}
                            >
                              {checked ? (
                                <Check className="w-4 h-4 stroke-[3]" />
                              ) : (
                                <span className="text-[10px] opacity-0 group-hover:opacity-100">•</span>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={() => onDeleteHabit(habit.id)}
                      className="p-2 rounded-xl bg-white/5 border border-white/5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all mt-4 md:mt-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              );
            })}

            {habits.length === 0 && (
              <div className="text-center py-16 border border-dashed border-white/5 rounded-2xl bg-white/[0.012]">
                <Flame className="w-10 h-10 text-neutral-700 mx-auto mb-3" />
                <h4 className="text-sm font-semibold text-slate-400 mb-1">Contract Ledger Vacuum</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">Establish contracts to structure absolute daily productivity values and earn multiplier XPs.</p>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
