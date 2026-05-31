import { useMemo } from 'react';
import { Task, CategoryType, Habit } from '../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, Cell, PieChart, Pie } from 'recharts';
import { TrendingUp, BarChart2, PieChart as PieIcon, Sparkles } from 'lucide-react';

interface AnalyticsViewProps {
  tasks: Task[];
  habits: Habit[];
}

export default function AnalyticsView({ tasks, habits }: AnalyticsViewProps) {
  
  // 1. Completion Rate over last 15 days
  const completionOverTime = useMemo(() => {
    const today = new Date("2026-05-31");
    const dates: string[] = [];
    
    for (let i = 14; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }

    return dates.map(date => {
      const dateTasks = tasks.filter(t => t.date === date);
      const total = dateTasks.length;
      const completed = dateTasks.filter(t => t.completed).length;
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
      
      // format date label as e.g. "May 25"
      const dateObj = new Date(date);
      const label = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      return {
        date,
        label,
        total,
        completed,
        rate
      };
    });
  }, [tasks]);

  // 2. Category execution densities
  const categorySplit = useMemo(() => {
    const counts: Record<CategoryType, number> = {
      'SaaS': 0,
      'Agency': 0,
      'Deen Discipline': 0,
      'Digital Products': 0,
      'Personal': 0
    };

    tasks.forEach(task => {
      if (task.completed) {
        counts[task.category] = (counts[task.category] || 0) + 1;
      }
    });

    const colors = {
      'SaaS': '#22d3ee', // cyan
      'Agency': '#6366f1', // indigo
      'Deen Discipline': '#34d399', // emerald
      'Digital Products': '#f472b6', // pink
      'Personal': '#fbbf24' // amber
    };

    return Object.entries(counts).map(([category, count]) => ({
      name: category,
      value: count,
      color: colors[category as CategoryType]
    }));
  }, [tasks]);

  // 3. Habit success rates
  const habitStreaks = useMemo(() => {
    return habits.map(h => {
      const historyEntries = Object.entries(h.history || {});
      const completed = historyEntries.filter(([_, val]) => val === true).length;
      const rate = historyEntries.length > 0 ? Math.round((completed / historyEntries.length) * 100) : 0;
      return {
        name: h.title.length > 20 ? h.title.substring(0, 18) + '...' : h.title,
        successRate: rate,
        currentStreak: h.currentStreak,
        bestStreak: h.bestStreak
      };
    });
  }, [habits]);

  // Overall metrics summary
  const statistics = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    // Habits metrics
    let totalHabitDays = 0;
    let completedHabitDays = 0;
    habits.forEach(h => {
      Object.values(h.history || {}).forEach(val => {
        totalHabitDays++;
        if (val) completedHabitDays++;
      });
    });
    const habitRate = totalHabitDays > 0 ? Math.round((completedHabitDays / totalHabitDays) * 100) : 0;

    return {
      taskCompletionRate: rate,
      totalCompletedTasks: completed,
      overallHabitRate: habitRate,
      activeHabitsCount: habits.length
    };
  }, [tasks, habits]);

  return (
    <div className="space-y-6" id="analytics-view-root">
      
      {/* Visual KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Task Completion Rate', value: `${statistics.taskCompletionRate}%`, sub: 'All logged projects', icon: TrendingUp, color: 'text-indigo-400' },
          { label: 'Total Task Focuses', value: statistics.totalCompletedTasks, sub: 'Historical ledger count', icon: BarChart2, color: 'text-cyan-400' },
          { label: 'Overall Habit Score', value: `${statistics.overallHabitRate}%`, sub: 'Discipline success rate', icon: Sparkles, color: 'text-emerald-400' },
          { label: 'Tracked Contracts', value: statistics.activeHabitsCount, sub: 'Rigid habit trackers active', icon: PieIcon, color: 'text-pink-400' }
        ].map((kpi, idx) => {
          return (
            <div key={idx} className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-4.5 flex flex-col justify-between h-28 relative overflow-hidden shadow-xl shadow-black/5">
              <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 rounded-full blur-2xl" />
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">{kpi.label}</span>
                <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
              </div>
              <div className="mt-2 text-left">
                <div className="text-2xl font-bold font-mono text-white leading-none tracking-tight">{kpi.value}</div>
                <span className="text-[10px] text-slate-500 block mt-1">{kpi.sub}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recharts Grid section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6">
        
        {/* Left main card: Completion rate timeline */}
        <div className="lg:col-span-8 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-5 shadow-xl shadow-black/5">
          <div className="flex justify-between items-center pb-4 border-b border-white/5 mb-5">
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Task Completion Velocity Index</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Aggregated task completion rate percentage (%) across the past 15 days.</p>
            </div>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={completionOverTime} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="label" 
                  stroke="#525252" 
                  fontSize={8} 
                  fontFamily="monospace"
                  tickLine={false}
                />
                <YAxis 
                  stroke="#525252" 
                  fontSize={8} 
                  fontFamily="monospace"
                  tickGap={10}
                  domain={[0, 100]}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#111116', 
                    borderColor: 'rgba(255, 255, 255, 0.08)', 
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontFamily: 'monospace',
                    fontSize: '10px'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="rate" 
                  stroke="#6366f1" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorRate)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right card: Sector breakdown pie */}
        <div className="lg:col-span-4 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-5 shadow-xl shadow-black/5">
          <div className="flex justify-between items-center pb-4 border-b border-white/5 mb-5">
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Sector Breakdown Densities</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Focus concentration categories.</p>
            </div>
          </div>
          <div className="w-full h-48 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categorySplit.filter(c => c.value > 0)}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categorySplit.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#111116', 
                    borderColor: 'rgba(255, 255, 255, 0.08)', 
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontFamily: 'monospace',
                    fontSize: '10px'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Custom legend */}
          <div className="space-y-1.5 mt-4">
            {categorySplit.map((entry, idx) => (
              <div key={idx} className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: entry.color }} />
                  <span>{entry.name}</span>
                </div>
                <strong className="text-white">{entry.value} completed</strong>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom card: Habits streaks & completion scores */}
        <div className="lg:col-span-12 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-5 shadow-xl shadow-black/5">
          <div className="flex justify-between items-center pb-4 border-b border-white/5 mb-5">
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Habit Success Rates (%) & Streaks</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Success counts mapped against current active streaks.</p>
            </div>
          </div>
          <div className="w-full h-60">
            {habitStreaks.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={habitStreaks} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis 
                    dataKey="name" 
                    stroke="#525252" 
                    fontSize={8} 
                    fontFamily="monospace"
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="#525252" 
                    fontSize={8} 
                    fontFamily="monospace"
                    domain={[0, 100]}
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#111116', 
                      borderColor: 'rgba(255, 255, 255, 0.08)', 
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontFamily: 'monospace',
                      fontSize: '10px'
                    }} 
                  />
                  <Bar dataKey="successRate" radius={[4, 4, 0, 0]}>
                    {habitStreaks.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#6366f1' : '#f472b6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 font-mono">
                No active habits configured.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
