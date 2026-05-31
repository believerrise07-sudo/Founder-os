import React, { useState } from 'react';
import { WeeklyReview } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Award, AlertTriangle, Lightbulb, TrendingUp, Plus, Trash2, Calendar, ClipboardCheck } from 'lucide-react';

interface WeeklyReviewProps {
  reviews: WeeklyReview[];
  onSaveReview: (review: Omit<WeeklyReview, 'id' | 'userId' | 'createdAt'>) => void;
}

export default function WeeklyReviewComponent({ reviews, onSaveReview }: WeeklyReviewProps) {
  const [activeReviewIdx, setActiveReviewIdx] = useState<number | null>(reviews.length > 0 ? reviews.length - 1 : null);
  const [isCreating, setIsCreating] = useState(reviews.length === 0);
  
  const [wins, setWins] = useState<string[]>(['']);
  const [failures, setFailures] = useState<string[]>(['']);
  const [lessons, setLessons] = useState<string[]>(['']);
  const [improvements, setImprovements] = useState<string[]>(['']);
  const [weekEnding, setWeekEnding] = useState('2026-05-31');

  const addBullet = (type: 'wins' | 'failures' | 'lessons' | 'improvements') => {
    if (type === 'wins') setWins([...wins, '']);
    if (type === 'failures') setFailures([...failures, '']);
    if (type === 'lessons') setLessons([...lessons, '']);
    if (type === 'improvements') setImprovements([...improvements, '']);
  };

  const updateBullet = (index: number, value: string, type: 'wins' | 'failures' | 'lessons' | 'improvements') => {
    if (type === 'wins') {
      const updated = [...wins];
      updated[index] = value;
      setWins(updated);
    }
    if (type === 'failures') {
      const updated = [...failures];
      updated[index] = value;
      setFailures(updated);
    }
    if (type === 'lessons') {
      const updated = [...lessons];
      updated[index] = value;
      setLessons(updated);
    }
    if (type === 'improvements') {
      const updated = [...improvements];
      updated[index] = value;
      setImprovements(updated);
    }
  };

  const removeBullet = (index: number, type: 'wins' | 'failures' | 'lessons' | 'improvements') => {
    if (type === 'wins' && wins.length > 1) setWins(wins.filter((_, i) => i !== index));
    if (type === 'failures' && failures.length > 1) setFailures(failures.filter((_, i) => i !== index));
    if (type === 'lessons' && lessons.length > 1) setLessons(lessons.filter((_, i) => i !== index));
    if (type === 'improvements' && improvements.length > 1) setImprovements(improvements.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Filter out empty bullets
    const cleanWins = wins.filter(b => b.trim() !== '');
    const cleanFailures = failures.filter(b => b.trim() !== '');
    const cleanLessons = lessons.filter(b => b.trim() !== '');
    const cleanImprovements = improvements.filter(b => b.trim() !== '');

    if (cleanWins.length === 0 || cleanFailures.length === 0) {
      alert("Please record at least one win and one operational failure to maintain accountability.");
      return;
    }

    onSaveReview({
      weekEnding,
      wins: cleanWins,
      failures: cleanFailures,
      lessons: cleanLessons,
      improvements: cleanImprovements
    });

    setIsCreating(false);
  };

  const activeReview = activeReviewIdx !== null ? reviews[activeReviewIdx] : null;

  return (
    <div className="space-y-6" id="weekly-review-center">
      
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Weekly Review Headquarters</h2>
          <p className="text-xs text-slate-400">Strict weekly audit of wins, structural failures, learning dividends, and improvements.</p>
        </div>

        <div className="flex gap-2">
          {reviews.length > 0 && (
            <button
              onClick={() => {
                setIsCreating(!isCreating);
                if (!isCreating) {
                  // Prepopulate inputs
                  setWins(['']);
                  setFailures(['']);
                  setLessons(['']);
                  setImprovements(['']);
                } else {
                  setActiveReviewIdx(reviews.length - 1);
                }
              }}
              className="px-4 py-2 rounded-xl border border-white/10 text-xs font-mono text-slate-200 bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
            >
              {isCreating ? "View Archive" : "Record Week's Audit (+300 XP)"}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Navigation Sidebar of reviews */}
        <div className="lg:col-span-3 space-y-2">
          <label className="text-[10px] font-mono tracking-wider text-slate-500 uppercase">Audit Records</label>
          <div className="space-y-1.5 max-h-[300px] lg:max-h-[500px] overflow-y-auto pr-1 scrollbar-thin">
            {reviews.map((rev, idx) => (
              <button
                key={rev.id}
                onClick={() => {
                  setIsCreating(false);
                  setActiveReviewIdx(idx);
                }}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex flex-col gap-1 cursor-pointer ${
                  !isCreating && activeReviewIdx === idx
                    ? 'bg-white/10 border-white/15 text-white shadow-md shadow-indigo-500/5'
                    : 'bg-white/5 border-white/5 hover:bg-white/[0.08] hover:border-white/10 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-mono font-medium">
                  <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>Week Ending {rev.weekEnding}</span>
                </div>
                <div className="text-[10px] text-slate-500 truncate pl-5">
                  Wins: {rev.wins.length} | Lessons: {rev.lessons.length}
                </div>
              </button>
            ))}
            {reviews.length === 0 && (
              <div className="text-center py-6 text-xs text-slate-500 border border-dashed border-white/5 rounded-xl font-mono">
                No past logs recorded.
              </div>
            )}
          </div>
        </div>

        {/* Core Review Work Area */}
        <div className="lg:col-span-9">
          <AnimatePresence mode="wait">
            {isCreating ? (
              <motion.form
                key="review-editor"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handleSubmit}
                className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 space-y-6 shadow-xl shadow-black/10"
              >
                <div className="flex justify-between items-center pb-4 border-b border-white/5">
                  <span className="text-sm font-semibold tracking-tight text-white flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-indigo-400" />
                    New Operational Balance Sheet
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400">Week Ending:</span>
                    <input
                      type="date"
                      value={weekEnding}
                      onChange={(e) => setWeekEnding(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none focus:border-indigo-500/50"
                    />
                  </div>
                </div>

                {/* Wins & Failures side-by-side */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Wins */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-mono tracking-wider uppercase text-emerald-400 flex items-center gap-1.5 font-bold">
                        <Award className="w-4 h-4" /> Wins & Focus Milestones
                      </h4>
                      <button
                        type="button"
                        onClick={() => addBullet('wins')}
                        className="p-1 px-1.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/[0.08] transition-all cursor-pointer"
                      >
                        <Plus className="w-3" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      {wins.map((win, i) => (
                        <div key={i} className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={win}
                            onChange={(e) => updateBullet(i, e.target.value, 'wins')}
                            placeholder="e.g. Completed initial pricing modules"
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/55"
                            required={i === 0}
                          />
                          {wins.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeBullet(i, 'wins')}
                              className="text-slate-500 hover:text-red-400 transition-colors p-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Failures */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-mono tracking-wider uppercase text-red-400 flex items-center gap-1.5 font-bold">
                        <AlertTriangle className="w-4 h-4" /> Hard Failures & Friction
                      </h4>
                      <button
                        type="button"
                        onClick={() => addBullet('failures')}
                        className="p-1 px-1.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/[0.08] transition-all cursor-pointer"
                      >
                        <Plus className="w-3" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      {failures.map((fail, i) => (
                        <div key={i} className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={fail}
                            onChange={(e) => updateBullet(i, e.target.value, 'failures')}
                            placeholder="e.g. Compromised sleep schedule mid-week"
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/55"
                            required={i === 0}
                          />
                          {failures.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeBullet(i, 'failures')}
                              className="text-slate-500 hover:text-red-400 transition-colors p-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Lessons & Improvements side-by-side */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Lessons */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-mono tracking-wider uppercase text-amber-400 flex items-center gap-1.5 font-bold">
                        <Lightbulb className="w-4 h-4" /> Key Insights & Principles
                      </h4>
                      <button
                        type="button"
                        onClick={() => addBullet('lessons')}
                        className="p-1 px-1.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/[0.08] transition-all cursor-pointer"
                      >
                        <Plus className="w-3" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      {lessons.map((less, i) => (
                        <div key={i} className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={less}
                            onChange={(e) => updateBullet(i, e.target.value, 'lessons')}
                            placeholder="e.g. Rigid screen curfews save morning flow"
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/55"
                          />
                          {lessons.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeBullet(i, 'lessons')}
                              className="text-slate-500 hover:text-red-400 transition-colors p-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Improvements */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-mono tracking-wider uppercase text-indigo-400 flex items-center gap-1.5 font-bold">
                        <TrendingUp className="w-4 h-4" /> Practical Corrections
                      </h4>
                      <button
                        type="button"
                        onClick={() => addBullet('improvements')}
                        className="p-1 px-1.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/[0.08] transition-all cursor-pointer"
                      >
                        <Plus className="w-3" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      {improvements.map((imp, i) => (
                        <div key={i} className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={imp}
                            onChange={(e) => updateBullet(i, e.target.value, 'improvements')}
                            placeholder="e.g. Setup device cold blockades at 21:00"
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/55"
                          />
                          {improvements.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeBullet(i, 'improvements')}
                              className="text-slate-500 hover:text-red-400 transition-colors p-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-white/10 border border-white/15 hover:bg-white/15 text-white font-semibold text-xs rounded-xl hover:shadow-lg hover:shadow-indigo-500/5 active:scale-98 transition-all cursor-pointer"
                    id="submit-weekly-review-btn"
                  >
                    Lock Board Audit & Log XP (+300 XP)
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="review-viewer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 space-y-6 shadow-xl shadow-black/10"
              >
                {activeReview ? (
                  <>
                    {/* Header Details */}
                    <div className="flex justify-between items-start pb-4 border-b border-white/5">
                      <div>
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                          <ClipboardCheck className="w-4 h-4 text-emerald-400" />
                          Analytical Ledger Audit
                        </h3>
                        <p className="text-[10px] font-mono text-slate-500 mt-0.5">WEEK ENDING {activeReview.weekEnding}</p>
                      </div>
                      <div className="text-[10px] font-mono bg-white/5 border border-white/10 text-slate-400 py-1 px-2.5 rounded-xl">
                        STATUS: COMMITTED
                      </div>
                    </div>

                    {/* Operational Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Wins block */}
                      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 shadow-sm">
                        <div className="flex items-center gap-2 pb-3 mb-3 border-b border-white/5 text-emerald-400 font-mono text-xs uppercase font-bold">
                          <Award className="w-4 h-4 shrink-0" />
                          <span>Wins & Focus Areas</span>
                        </div>
                        <ul className="space-y-2.5">
                          {activeReview.wins.map((win, idx) => (
                            <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 select-text hover:translate-x-0.5 transition-transform duration-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                              <span className="leading-relaxed">{win}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Failures block */}
                      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 shadow-sm">
                        <div className="flex items-center gap-2 pb-3 mb-3 border-b border-white/5 text-red-400 font-mono text-xs uppercase font-bold">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>High Friction / Failures</span>
                        </div>
                        <ul className="space-y-2.5">
                          {activeReview.failures.map((fail, idx) => (
                            <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 select-text hover:translate-x-0.5 transition-transform duration-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500/80 shrink-0 mt-1.5" />
                              <span className="leading-relaxed">{fail}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Lessons block */}
                      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 shadow-sm">
                        <div className="flex items-center gap-2 pb-3 mb-3 border-b border-white/5 text-amber-400 font-mono text-xs uppercase font-bold">
                          <Lightbulb className="w-4 h-4 shrink-0" />
                          <span>Learning Dividend / Axioms</span>
                        </div>
                        <ul className="space-y-2.5">
                          {activeReview.lessons.map((less, idx) => (
                            <li key={idx} className="text-xs text-slate-305 text-slate-300 flex items-start gap-2 select-text hover:translate-x-0.5 transition-transform duration-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                              <span className="leading-relaxed">{less}</span>
                            </li>
                          ))}
                          {(!activeReview.lessons || activeReview.lessons.length === 0) && (
                            <span className="text-slate-500 text-xs font-mono">No learnings logged.</span>
                          )}
                        </ul>
                      </div>

                      {/* Improvements block */}
                      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 shadow-sm">
                        <div className="flex items-center gap-2 pb-3 mb-3 border-b border-white/5 text-indigo-400 font-mono text-xs uppercase font-bold">
                          <TrendingUp className="w-4 h-4 shrink-0" />
                          <span>Structural Correction Plan</span>
                        </div>
                        <ul className="space-y-2.5">
                          {activeReview.improvements.map((imp, idx) => (
                            <li key={idx} className="text-xs text-slate-355 text-slate-300 flex items-start gap-2 select-text hover:translate-x-0.5 transition-transform duration-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0 mt-1.5" />
                              <span className="leading-relaxed">{imp}</span>
                            </li>
                          ))}
                          {(!activeReview.improvements || activeReview.improvements.length === 0) && (
                            <span className="text-slate-500 text-xs font-mono">No corrections logged.</span>
                          )}
                        </ul>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-16">
                    <AlertTriangle className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                    <h3 className="text-sm font-semibold text-white mb-2">Awaiting Review Record</h3>
                    <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto leading-relaxed">No weekly audits have been logged yet. Review your actions and establish absolute objective performance metrics.</p>
                    <button
                      onClick={() => setIsCreating(true)}
                      className="px-5 py-2.5 bg-white/10 border border-white/10 hover:bg-white/15 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      Record Your First Board Audit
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
