import { useState } from 'react';
import { UserProfile, Task, Habit, WeeklyReview, SundayPlanning, AIAdvice } from '../types';
import { motion } from 'motion/react';
import { Cpu, Sparkles, CheckCircle2, ChevronRight, XCircle, Zap, ShieldCheck, Quote, AlertCircle } from 'lucide-react';

interface AICoachProps {
  profile: UserProfile;
  tasks: Task[];
  habits: Habit[];
  weeklyReviews: WeeklyReview[];
  sundayPlans: SundayPlanning[];
}

export default function AICoach({ profile, tasks, habits, weeklyReviews, sundayPlans }: AICoachProps) {
  const [advice, setAdvice] = useState<AIAdvice | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState('');

  const loadingSteps = [
    "Compiling daily task completion rates...",
    "Auditing habit recurrence history...",
    "Scanning weekly review lesson structures...",
    "Querying Sunday strategic planning path forecasts...",
    "Consulting server-side Gemini weights...",
    "Structuring elite corrective actionable pathways..."
  ];

  const fetchAdvice = async () => {
    setLoading(true);
    setLoadingStep(0);
    setError('');

    // Start step animation
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
    }, 700);

    try {
      const response = await fetch('/api/coach', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          profile,
          tasks,
          habits,
          weeklyReviews,
          sundayPlans
        })
      });

      const data = await response.json();
      clearInterval(interval);

      if (response.ok) {
        setAdvice(data);
      } else {
        setError(data.message || 'The AI Coach is taking a break. Please check your secrets configurations.');
      }
    } catch (err: any) {
      clearInterval(interval);
      setError('Connection interrupted. Please verify server status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="ai-coach-dashboard">
      
      {/* Banner / Strategic overview header */}
      <div className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl shadow-black/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-1 relative z-10">
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Cpu className="w-5 h-5 text-indigo-400" />
            Core-OS AI Diagnostic Hub
          </h2>
          <p className="text-xs text-slate-400 font-sans max-w-xl">
            Our high-stakes executive intelligence analyzes your recent habits, review indexes, and Sunday planning data to deliver surgical operational alignments.
          </p>
        </div>

        {!loading && (
          <button
            onClick={fetchAdvice}
            className="px-5 py-2.5 rounded-xl bg-white/10 border border-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-indigo-500/5 active:scale-98 transition-all shrink-0 self-start md:self-auto"
            id="trigger-diagnostics-btn"
          >
            <Sparkles className="w-4 h-4 shrink-0 animate-pulse text-indigo-300" />
            Trigger Core Diagnosis
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-500/5 border border-red-500/10 p-4 rounded-2xl flex items-start gap-3 shadow-lg">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-red-400 uppercase tracking-wider block">Diagnostics Impediment</span>
            <p className="text-xs text-slate-300">{error}</p>
            <span className="text-[10px] font-mono text-slate-500 block pt-1 uppercase">REASON: Verify GEMINI_API_KEY inside the Secrets panel.</span>
          </div>
        </div>
      )}

      {/* Loading Block Card */}
      {loading && (
        <div className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[350px] relative overflow-hidden shadow-xl shadow-black/10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_50%,rgba(99,102,241,0.06),transparent)] pointer-events-none" />
          
          {/* Glowing pulse ring */}
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl scale-125 animate-pulse" />
            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center relative z-10 animate-spin" style={{ animationDuration: '4s' }}>
              <Cpu className="w-8 h-8 text-indigo-400" />
            </div>
          </div>

          <h3 className="text-sm font-semibold text-white tracking-widest uppercase font-mono mb-2">Analyzing Execution Matrix</h3>
          
          {/* Step description */}
          <motion.div
            key={loadingStep}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs font-mono text-indigo-400 h-4"
          >
            {loadingSteps[loadingStep]}
          </motion.div>

          <div className="w-48 h-1 bg-white/5 border border-white/10 rounded-full mt-4 overflow-hidden mx-auto">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full transition-all duration-300" 
              style={{ width: `${((loadingStep + 1) / loadingSteps.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Advice Dashboard Sheet */}
      {!loading && advice && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6 select-none leading-relaxed">
          
          {/* Summary Banner Column */}
          <div className="lg:col-span-12 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-5 relative overflow-hidden shadow-2xl shadow-indigo-950/5">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-indigo-550 via-pink-500 to-cyan-500 from-indigo-500" />
            <div className="flex items-start gap-4">
              <span className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400 mt-1 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">Diagnostics Executive Summary</span>
                <p className="text-xs md:text-sm text-slate-200 select-text font-medium leading-relaxed">{advice.summary}</p>
              </div>
            </div>
          </div>

          {/* Strengths & Corrective friction cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:col-span-12 gap-6">
            
            {/* Strengths */}
            <div className="bg-white/[0.02] backdrop-blur-md border border-white/5 rounded-2xl p-5 space-y-4 shadow-sm">
              <h3 className="text-xs font-mono font-bold tracking-wider text-emerald-400 uppercase flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Operational Execution Highs
              </h3>
              <ul className="space-y-3">
                {advice.strengths.map((str, idx) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-start gap-3 select-text leading-relaxed hover:translate-x-0.5 transition-transform">
                    <span className="p-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 mt-0.5 shrink-0">
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Inefficiencies */}
            <div className="bg-white/[0.02] backdrop-blur-md border border-white/5 rounded-2xl p-5 space-y-4 shadow-sm">
              <h3 className="text-xs font-mono font-bold tracking-wider text-red-400 uppercase flex items-center gap-2">
                <XCircle className="w-4 h-4 animate-pulse" /> Structural Inefficiencies
              </h3>
              <ul className="space-y-3">
                {advice.weaknesses.map((weak, idx) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-start gap-3 select-text leading-relaxed hover:translate-x-0.5 transition-transform">
                    <span className="p-0.5 rounded-lg bg-red-500/10 text-red-400 mt-0.5 shrink-0">
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Sovereign operational actions */}
          <div className="lg:col-span-8 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-5 space-y-4 shadow-xl">
            <h3 className="text-xs font-mono font-bold tracking-wider text-indigo-400 uppercase flex items-center gap-2">
              <Zap className="w-4 h-4" /> Tactile Action Plan (Urgent Priority)
            </h3>
            <div className="space-y-3">
              {advice.actionPlan.map((action, idx) => (
                <div key={idx} className="bg-white/[0.02] p-4 rounded-xl flex items-start gap-4 border border-white/5">
                  <span className="w-6 h-6 rounded-full bg-white/5 border border-white/10 text-indigo-450 text-indigo-400 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                    0{idx + 1}
                  </span>
                  <p className="text-xs text-slate-205 text-slate-200 select-text leading-relaxed font-sans">{action}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quote sheet from Performance Psychologist */}
          <div className="lg:col-span-4 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between h-full min-h-[220px] shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
            <Quote className="w-8 h-8 text-indigo-500/10" />
            <div className="space-y-3 my-4">
              <p className="text-xs text-slate-300 select-text italic leading-relaxed font-sans font-medium">
                "{advice.coachingMessage}"
              </p>
            </div>
            <div className="border-t border-white/5 pt-3 flex justify-between items-center text-[9px] font-mono text-slate-500">
              <span>FOUNDER INSTRUCTIONS INITIATED</span>
              <span>100% RELIABILITY RATING</span>
            </div>
          </div>

        </div>
      )}

      {/* Placeholder state */}
      {!loading && !advice && (
        <div className="border border-dashed border-white/5 rounded-2xl p-16 text-center select-none bg-white/[0.01]">
          <Cpu className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-400 mb-1">Analytical Pipeline Idle</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-5 font-sans leading-relaxed">
            Core-OS AI is standing by. Generate a customized executive diagnostics report by clicking below or above.
          </p>
          <button
            onClick={fetchAdvice}
            className="px-5 py-2.5 rounded-xl bg-white/10 border border-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-all cursor-pointer shadow-lg hover:shadow-indigo-500/5"
          >
            Launch Diagnostic Run
          </button>
        </div>
      )}

    </div>
  );
}
