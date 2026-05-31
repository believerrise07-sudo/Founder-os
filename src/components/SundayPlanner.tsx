import React, { useState } from 'react';
import { SundayPlanning } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Target, DollarSign, ListTodo, Plus, Trash2, Calendar, LayoutGrid, CheckCircle } from 'lucide-react';

interface SundayPlannerProps {
  plans: SundayPlanning[];
  onSavePlan: (plan: Omit<SundayPlanning, 'id' | 'userId' | 'createdAt'>) => void;
}

export default function SundayPlannerComponent({ plans, onSavePlan }: SundayPlannerProps) {
  const [activePlanIdx, setActivePlanIdx] = useState<number | null>(plans.length > 0 ? plans.length - 1 : null);
  const [isCreating, setIsCreating] = useState(plans.length === 0);

  const [coreFocus, setCoreFocus] = useState('');
  const [revenueGoal, setRevenueGoal] = useState('');
  const [primaryTask, setPrimaryTask] = useState('');
  const [highImpactTasks, setHighImpactTasks] = useState<string[]>(['']);
  const [microGoals, setMicroGoals] = useState<string[]>(['']);
  const [weekStarting, setWeekStarting] = useState('2026-06-01');

  const addHighImpact = () => setHighImpactTasks([...highImpactTasks, '']);
  const addMicroGoal = () => setMicroGoals([...microGoals, '']);

  const updateHighImpact = (index: number, val: string) => {
    const updated = [...highImpactTasks];
    updated[index] = val;
    setHighImpactTasks(updated);
  };

  const updateMicroGoal = (index: number, val: string) => {
    const updated = [...microGoals];
    updated[index] = val;
    setMicroGoals(updated);
  };

  const removeHighImpact = (index: number) => {
    if (highImpactTasks.length > 1) setHighImpactTasks(highImpactTasks.filter((_, i) => i !== index));
  };

  const removeMicroGoal = (index: number) => {
    if (microGoals.length > 1) setMicroGoals(microGoals.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanHighImpact = highImpactTasks.filter(t => t.trim() !== '');
    const cleanMicro = microGoals.filter(t => t.trim() !== '');

    if (!coreFocus || !primaryTask) {
      alert("Please supply both a Core focus theme and a Primary critical path task.");
      return;
    }

    onSavePlan({
      weekStarting,
      coreFocus,
      revenueGoal: revenueGoal || '0',
      primaryTask,
      highImpactTasks: cleanHighImpact,
      microGoals: cleanMicro
    });

    setIsCreating(false);
  };

  const activePlan = activePlanIdx !== null ? plans[activePlanIdx] : null;

  return (
    <div className="space-y-6" id="sunday-planner-root">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Sunday Forecast & Planning Center</h2>
          <p className="text-xs text-slate-400 font-sans">Lay out strategic themes, high-impact tasks, and target numbers before the week triggers.</p>
        </div>

        <div className="flex gap-2">
          {plans.length > 0 && (
            <button
              onClick={() => {
                setIsCreating(!isCreating);
                if (!isCreating) {
                  // Prepopulate inputs
                  setCoreFocus('');
                  setRevenueGoal('');
                  setPrimaryTask('');
                  setHighImpactTasks(['']);
                  setMicroGoals(['']);
                } else {
                  setActivePlanIdx(plans.length - 1);
                }
              }}
              className="px-4 py-2 rounded-xl border border-white/10 text-xs font-mono text-slate-200 bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
            >
              {isCreating ? "View Planned Forecasts" : "Forecast Upcoming Week (+150 XP)"}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Forecast Navigation */}
        <div className="lg:col-span-3 space-y-2">
          <label className="text-[10px] font-mono tracking-wider text-slate-500 uppercase font-semibold">Operational Forecasts</label>
          <div className="space-y-1.5 max-h-[300px] lg:max-h-[500px] overflow-y-auto pr-1">
            {plans.map((pl, idx) => (
              <button
                key={pl.id}
                onClick={() => {
                  setIsCreating(false);
                  setActivePlanIdx(idx);
                }}
                className={`w-full text-left p-3 rounded-xl border transition-all flex flex-col gap-1 cursor-pointer ${
                  !isCreating && activePlanIdx === idx
                    ? 'bg-white/10 border-white/20 text-white shadow-xl shadow-black/20'
                    : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.06] hover:border-white/10 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-mono font-medium">
                  <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>Week starting {pl.weekStarting}</span>
                </div>
                <div className="text-[10px] text-indigo-400 font-mono truncate pl-5">
                  Goal: ${pl.revenueGoal} MRR
                </div>
              </button>
            ))}
            {plans.length === 0 && (
              <div className="text-center py-6 text-xs text-slate-500 border border-dashed border-white/5 rounded-xl font-mono">
                No planned forecasts yet.
              </div>
            )}
          </div>
        </div>

        {/* Core Planner Form */}
        <div className="lg:col-span-9">
          <AnimatePresence mode="wait">
            {isCreating ? (
              <motion.form
                key="planning-editor"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handleSubmit}
                className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 space-y-6 shadow-xl shadow-black/10"
              >
                <div className="flex justify-between items-center pb-4 border-b border-white/5">
                  <span className="text-sm font-semibold tracking-tight text-white flex items-center gap-2">
                    <Target className="w-4 h-4 text-indigo-400" />
                    New Forecast Blueprint
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400">Target Launch Date:</span>
                    <input
                      type="date"
                      value={weekStarting}
                      onChange={(e) => setWeekStarting(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none focus:border-indigo-500/50"
                    />
                  </div>
                </div>

                {/* Core Focus & Revenue target */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 animate-none">
                  <div className="md:col-span-8 space-y-1.5">
                    <label className="text-xs font-mono text-slate-400 tracking-wider uppercase block">Core Strategic Theme</label>
                    <input
                      type="text"
                      value={coreFocus}
                      onChange={(e) => setCoreFocus(e.target.value)}
                      placeholder="e.g. Accelerate client onboarding pipeline"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
                      required
                    />
                  </div>

                  <div className="md:col-span-4 space-y-1.5">
                    <label className="text-xs font-mono text-slate-400 tracking-wider uppercase block">Weekly Target Revenue ($)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="number"
                        value={revenueGoal}
                        onChange={(e) => setRevenueGoal(e.target.value)}
                        placeholder="e.g. 2500"
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Primary Critical Path Task */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 tracking-wider uppercase block">The One Critical Path Task (Sovereign Focus)</label>
                  <input
                    type="text"
                    value={primaryTask}
                    onChange={(e) => setPrimaryTask(e.target.value)}
                    placeholder="e.g. Solidify automated billing webhooks to clear payment blockade"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-550 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 font-medium"
                    required
                  />
                  <span className="text-[10px] font-mono text-slate-500 block">The absolute single action, that if accomplished, will make everything else easier or unnecessary.</span>
                </div>

                {/* High impact tasks lists */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-mono tracking-wider uppercase text-slate-300 flex items-center gap-1.5 font-bold">
                      <ListTodo className="w-4 h-4 text-indigo-400" /> High-Impact Milestones
                    </label>
                    <button
                      type="button"
                      onClick={addHighImpact}
                      className="p-1 px-1.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/[0.08] transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {highImpactTasks.map((task, i) => (
                      <div key={i} className="flex gap-2 items-center">
                        <input
                          type="text"
                          value={task}
                          onChange={(e) => updateHighImpact(i, e.target.value)}
                          placeholder="e.g. Sequence agency email cohort 2"
                          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
                        />
                        {highImpactTasks.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeHighImpact(i)}
                            className="text-slate-500 hover:text-red-400 transition-colors p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Micro goals items */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-mono tracking-wider uppercase text-slate-300 flex items-center gap-1.5 font-bold">
                      <LayoutGrid className="w-4 h-4 text-indigo-400" /> Administrative & Micro Goals
                    </label>
                    <button
                      type="button"
                      onClick={addMicroGoal}
                      className="p-1 px-1.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/[0.08] transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {microGoals.map((micro, i) => (
                      <div key={i} className="flex gap-2 items-center">
                        <input
                          type="text"
                          value={micro}
                          onChange={(e) => updateMicroGoal(i, e.target.value)}
                          placeholder="e.g. Review product cohorts telemetry graphs"
                          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
                        />
                        {microGoals.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeMicroGoal(i)}
                            className="text-slate-500 hover:text-red-400 transition-colors p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-white/10 border border-white/15 hover:bg-white/15 text-white font-semibold text-xs rounded-xl hover:shadow-lg hover:shadow-indigo-500/5 active:scale-98 transition-all cursor-pointer"
                    id="submit-plan-btn"
                  >
                    Commit Sunday Forecast Blueprint (+150 XP)
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="planning-viewer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 space-y-6 shadow-xl shadow-black/10"
              >
                {activePlan ? (
                  <>
                    {/* Header values */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-5 border-b border-white/5 gap-4">
                      <div>
                        <div className="text-[10px] font-mono text-slate-505 text-slate-500 uppercase tracking-widest font-semibold">Planned Forecast Blueprint</div>
                        <h3 className="text-lg font-bold text-white mt-1">Week Starting {activePlan.weekStarting}</h3>
                      </div>
                      
                      {/* MRR badge */}
                      <div className="bg-emerald-500/10 border border-emerald-500/20 px-4 py-2.5 rounded-2xl flex items-center gap-3">
                        <DollarSign className="w-5 h-5 text-emerald-400" />
                        <div>
                          <div className="text-[10px] font-mono text-emerald-400 uppercase font-semibold">Strategic Revenue MRR</div>
                          <div className="text-sm font-bold font-mono text-white">${activePlan.revenueGoal} Goal</div>
                        </div>
                      </div>
                    </div>

                    {/* Operational Overview Fields */}
                    <div className="space-y-4">
                      {/* Focus Theme */}
                      <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl">
                        <div className="text-[10px] font-mono uppercase text-indigo-400 font-bold mb-1">Core Strategic Theme</div>
                        <div className="text-sm text-slate-300 font-medium select-text">{activePlan.coreFocus}</div>
                      </div>

                      {/* Sovereign primary task */}
                      <div className="border border-indigo-500/10 bg-indigo-500/5 p-5 rounded-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl" />
                        <div className="text-[10px] font-mono uppercase text-indigo-400 font-bold tracking-wider mb-2 flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5" /> Core Focus Path (Sovereign Action)
                        </div>
                        <div className="text-xs md:text-sm text-white font-medium select-text leading-relaxed">{activePlan.primaryTask}</div>
                      </div>

                      {/* High-Impact & Micro-Goals grids */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                        {/* High impact milestones */}
                        <div className="bg-white/[0.01] border border-white/5 p-5 rounded-xl">
                          <h4 className="text-xs font-mono font-bold uppercase text-slate-300 tracking-wider mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                            Planned Achievements
                          </h4>
                          <ul className="space-y-3">
                            {activePlan.highImpactTasks.map((t, idx) => (
                              <li key={idx} className="text-xs text-slate-400 flex items-start gap-2.5 select-text hover:translate-x-0.5 transition-transform duration-200">
                                <span className="font-mono text-[10px] text-indigo-450 text-indigo-400">0{idx + 1}.</span>
                                <span className="leading-relaxed text-slate-300">{t}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Micro targets */}
                        <div className="bg-white/[0.01] border border-white/5 p-5 rounded-xl">
                          <h4 className="text-xs font-mono font-bold uppercase text-slate-300 tracking-wider mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                            Administrative/Micro Goals
                          </h4>
                          <ul className="space-y-3">
                            {activePlan.microGoals.map((g, idx) => (
                              <li key={idx} className="text-xs text-slate-405 text-slate-400 flex items-start gap-2.5 select-text hover:translate-x-0.5 transition-transform duration-200">
                                <span className="font-mono text-[10px] text-slate-500 font-semibold">0{idx + 1}.</span>
                                <span className="leading-relaxed text-slate-300">{g}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-16">
                    <Target className="w-8 h-8 text-slate-650 text-slate-600 mx-auto mb-3 animate-pulse" />
                    <h3 className="text-sm font-semibold text-white mb-2">Awaiting Weekly Forecast</h3>
                    <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto leading-relaxed font-sans">You have not committed plans for upcoming sprints. Enter a core focus and revenue objectives.</p>
                    <button
                      onClick={() => setIsCreating(true)}
                      className="px-5 py-2.5 bg-white/10 border border-white/10 hover:bg-white/15 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      Draft Sunday Forecast Blueprint
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
