import { useMemo } from 'react';
import { Task } from '../types';
import { motion } from 'motion/react';
import { HelpCircle, Sparkles } from 'lucide-react';

interface HeatmapProps {
  tasks: Task[];
}

export default function Heatmap({ tasks }: HeatmapProps) {
  // Generate date list for the last 84 days (12 weeks) ending on 2026-05-31
  const daysList = useMemo(() => {
    const today = new Date("2026-05-31");
    const dates: string[] = [];
    
    // We want to fill weeks from Sunday to Saturday or simply the last 84 days
    // Let's grab 84 days ago
    for (let i = 83; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  }, []);

  // Compute tasks per day mapping
  const taskDensityMap = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach(task => {
      if (task.completed) {
        counts[task.date] = (counts[task.date] || 0) + 1;
      }
    });
    return counts;
  }, [tasks]);

  // Color mapper based on density
  const getCellColor = (count: number) => {
    if (!count || count === 0) return 'bg-white/[0.02] border-white/5 hover:bg-white/5';
    if (count <= 1) return 'bg-emerald-950/60 text-emerald-100 hover:bg-emerald-900/80 border-emerald-900/30';
    if (count <= 3) return 'bg-emerald-800/60 text-emerald-100 hover:bg-emerald-700/80 border-emerald-600/30';
    if (count <= 5) return 'bg-emerald-600/70 text-emerald-50 hover:bg-emerald-500/80 border-emerald-400/30';
    return 'bg-emerald-400 text-[#070709] font-bold hover:bg-emerald-300 border-emerald-300/40 shadow-lg shadow-emerald-400/10';
  };

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Let's group the list of 84 days into columns of 7 days to lay it out perfectly as weekly columns
  const weeks = useMemo(() => {
    const columns: string[][] = [];
    let currentWeek: string[] = [];
    
    daysList.forEach((date, index) => {
      currentWeek.push(date);
      if (currentWeek.length === 7 || index === daysList.length - 1) {
        columns.push(currentWeek);
        currentWeek = [];
      }
    });
    return columns;
  }, [daysList]);

  // Months labels positioning
  const monthsLabels = useMemo(() => {
    const labels: Array<{ name: string; colIndex: number }> = [];
    let lastMonth = '';
    
    weeks.forEach((week, colIdx) => {
      // Look at first day of the week
      const dateObj = new Date(week[0]);
      const monthName = dateObj.toLocaleDateString('en-US', { month: 'short' });
      if (monthName !== lastMonth) {
        labels.push({ name: monthName, colIndex: colIdx });
        lastMonth = monthName;
      }
    });
    return labels;
  }, [weeks]);

  // Total actions today
  const accomplishmentsToday = useMemo(() => {
    const todayStr = "2026-05-31";
    return taskDensityMap[todayStr] || 0;
  }, [taskDensityMap]);

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 relative overflow-hidden shadow-lg shadow-black/10" id="consistency-heatmap">
      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-white mb-1 flex items-center gap-2">
            Consistency Engine
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-emerald-950/50 border border-emerald-900/50 text-emerald-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              12 Weeks Metrics
            </span>
          </h3>
          <p className="text-xs text-neutral-400">Your atomic business execution frequency heatmap.</p>
        </div>
        
        {/* Legend */}
        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
          <span>Cold</span>
          <div className="w-3 h-3 rounded bg-white/[0.02] border border-white/5" />
          <div className="w-3 h-3 rounded bg-emerald-950/60 border border-emerald-900/30" />
          <div className="w-3 h-3 rounded bg-emerald-800/60 border border-emerald-600/30" />
          <div className="w-3 h-3 rounded bg-emerald-600/70 border border-emerald-400/30" />
          <div className="w-3 h-3 rounded bg-emerald-400" />
          <span>Hyperfocused</span>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-neutral-900 select-none">
        {/* Row labels */}
        <div className="flex flex-col justify-between pt-6 pb-2 text-[10px] font-mono text-neutral-500 w-8 pr-1 shrink-0">
          <span>Sun</span>
          <span>Tue</span>
          <span>Thu</span>
          <span>Sat</span>
        </div>

        {/* The Grid columns */}
        <div className="flex-1">
          {/* Months bar */}
          <div className="relative h-5 text-[10px] font-mono text-neutral-500">
            {monthsLabels.map((lbl, i) => (
              <span 
                key={i} 
                className="absolute" 
                style={{ left: `${lbl.colIndex * 15}px` }}
              >
                {lbl.name}
              </span>
            ))}
          </div>

          {/* Matrix */}
          <div className="flex gap-[3px]">
            {weeks.map((week, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-[3px]">
                {week.map((date) => {
                  const count = taskDensityMap[date] || 0;
                  const dateLabel = new Date(date).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                  });
                  
                  return (
                    <div
                      key={date}
                      className={`w-[12px] h-[12px] rounded-sm transition-all duration-300 relative group shrink-0 border border-transparent ${getCellColor(count)}`}
                    >
                      {/* Interactive Tooltip bubble */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 pointer-events-none">
                        <div className="bg-neutral-900 border border-neutral-800 text-white text-[10px] font-mono rounded px-2.5 py-1.5 whitespace-nowrap shadow-xl">
                          <div className="font-semibold text-emerald-400">{count} Actions Completed</div>
                          <div className="text-neutral-400 text-[9px] mt-0.5">{dateLabel}</div>
                        </div>
                        <div className="w-1.5 h-1.5 bg-neutral-900 border-r border-b border-neutral-800 rotate-45 absolute -bottom-[4px] left-1/2 -translate-x-1/2" />
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-white/5 flex flex-col sm:flex-row justify-between gap-4 text-xs font-mono text-slate-450 text-slate-450 text-slate-500">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded bg-emerald-500 animate-pulse" />
          <span>Status today: <strong className="text-white font-medium">{accomplishmentsToday ? `${accomplishmentsToday} actions executed` : 'Awaiting deep focus...'}</strong></span>
        </div>
        <div className="flex items-center gap-1.5 text-neutral-500">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Each cell indicates total verified goals checked off</span>
        </div>
      </div>
    </div>
  );
}
