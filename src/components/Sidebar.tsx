import { UserProfile, Achievement } from '../types';
import { 
  BarChart4, 
  CheckSquare, 
  Flame, 
  TrendingUp, 
  FileEdit, 
  Calendar, 
  Cpu, 
  LogOut, 
  Zap, 
  Award, 
  ShieldCheck, 
  DollarSign, 
  Layout,
  Crown,
  Lock,
  Target
} from 'lucide-react';

interface SidebarProps {
  profile: UserProfile;
  achievements: Achievement[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ profile, achievements, activeTab, setActiveTab, onLogout }: SidebarProps) {
  
  // Compute progress percentage
  const xpPercent = Math.min(Math.round((profile.xp / profile.nextLevelXp) * 100), 100);

  const navItems = [
    { id: 'dashboard', label: 'Command Center', icon: Layout },
    { id: 'tracker', label: 'Execution Tracker', icon: CheckSquare },
    { id: 'goals', label: 'Strategic Goals', icon: Target },
    { id: 'habits', label: 'Discipline Habits', icon: Flame },
    { id: 'review', label: 'Weekly Review', icon: FileEdit },
    { id: 'sunday', label: 'Sunday Planner', icon: Calendar },
    { id: 'analytics', label: 'Analytics Index', icon: TrendingUp },
    { id: 'coach', label: 'AI Performance Coach', icon: Cpu }
  ];

  const getAchievementIcon = (iconName: string) => {
    switch (iconName) {
      case 'Zap': return <Zap className="w-3.5 h-3.5 text-orange-400" />;
      case 'CheckCircle': return <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />;
      case 'DollarSign': return <DollarSign className="w-3.5 h-3.5 text-indigo-400" />;
      default: return <Award className="w-3.5 h-3.5 text-pink-400" />;
    }
  };

  return (
    <div className="w-full lg:w-64 h-full shrink-0 flex flex-col bg-[#0C0C0E]/90 backdrop-blur-md border-r border-white/5 justify-between py-6 px-4 space-y-6" id="dashboard-sidebar">
      
      <div className="space-y-6 shrink-0">
        
        {/* LOGO BANNER */}
        <div className="flex items-center gap-2.5 px-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 relative">
            <span className="font-bold text-white text-xs">F</span>
          </div>
          <div>
            <h1 className="text-sm font-sans font-extrabold tracking-wide text-white leading-none">FounderOS</h1>
            <span className="text-[9px] font-mono font-medium text-neutral-500 uppercase tracking-wider block mt-0.5">SOVEREIGN EXECUTIVE</span>
          </div>
        </div>

        {/* PROFILE CARD */}
        <div className="p-3.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl space-y-3">
          <div className="flex items-center gap-3">
            <img 
              src={profile.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"} 
              alt="Avatar" 
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full border border-white/10 bg-white/5 shrink-0"
            />
            <div className="min-w-0 pr-1">
              <div className="text-xs font-bold text-white tracking-tight truncate leading-tight select-text">{profile.fullName}</div>
              <span className="text-[9px] font-mono text-slate-500 truncate block select-text">{profile.email}</span>
            </div>
          </div>

          {/* Gamified Level index */}
          <div className="space-y-1 bg-white/[0.03] p-2.5 rounded-xl border border-white/5">
            <div className="flex justify-between items-center text-[9px] font-mono text-slate-400 font-bold">
              <span>LEVEL {profile.level} OPERATOR</span>
              <span>{profile.xp}/{profile.nextLevelXp} XP</span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full h-1.5 bg-white/5 border border-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full transition-all duration-500" 
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>

          {/* Streak KPI */}
          <div className="grid grid-cols-2 gap-2 text-center text-slate-400 font-mono text-[9px]">
            <div className="bg-white/[0.02] border border-white/5 p-2 rounded-xl">
              <span className="block text-[8px] text-slate-500 font-bold">CURRENT STREAK</span>
              <span className="text-[10px] text-orange-400 font-bold flex items-center justify-center gap-0.5 mt-0.5">
                <Flame className="w-3.5 h-3.5" /> {profile.currentStreak}d
              </span>
            </div>
            <div className="bg-white/[0.02] border border-white/5 p-2 rounded-xl">
              <span className="block text-[8px] text-slate-500 font-bold">BEST STREAK</span>
              <span className="text-[10px] text-indigo-400 font-bold flex items-center justify-center gap-0.5 mt-0.5">
                <Award className="w-3.5 h-3.5 text-indigo-400" /> {profile.bestStreak}d
              </span>
            </div>
          </div>
        </div>

        {/* NAVIGATION LINKS */}
        <div className="space-y-1.5">
          <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 block px-2.5 mb-1.5">Command Center Menu</span>
          {navItems.map((item) => {
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full text-left py-2 px-3.5 rounded-xl border text-xs gap-3 font-medium flex items-center transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white/10 border-white/15 text-white shadow shadow-black/40'
                    : 'bg-transparent border-transparent hover:bg-white/[0.02] hover:border-white/5 text-slate-400 hover:text-white'
                }`}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-indigo-400' : 'text-slate-550 text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

      </div>

      {/* ACHIEVEMENTS / FOOTER */}
      <div className="space-y-4 shrink-0">
        
        {/* Short list of Locked/Unlocked Achievements */}
        <div className="space-y-2">
          <label className="text-[9px] font-mono uppercase tracking-widest text-slate-550 text-slate-500 block px-2 mb-2">Unlocked Badges</label>
          <div className="space-y-1.5 max-h-[120px] overflow-y-auto scrollbar-thin pr-1">
            {achievements.map((ach) => {
              return (
                <div 
                  key={ach.id} 
                  className={`p-2.5 rounded-xl border text-[10px] flex items-center justify-between gap-1.5 transition-all ${
                    ach.unlocked 
                      ? 'bg-white/5 border-white/10 text-slate-200' 
                      : 'bg-white/[0.012] border-white/5 text-slate-550 text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0">
                      {ach.unlocked ? getAchievementIcon(ach.icon) : <Lock className="w-3.5 h-3.5 text-slate-700" />}
                    </span>
                    <span className="truncate leading-tight font-sans font-medium">{ach.title}</span>
                  </div>
                  <span className="font-mono text-[8px] text-slate-450 text-slate-500 shrink-0">
                    +{ach.xpReward} XP
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* LOGOUT */}
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 bg-transparent hover:bg-white/5 border border-transparent hover:border-white/10 text-slate-550 text-slate-550 hover:text-red-400 text-xs py-2 px-3 rounded-xl font-mono transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Disconnect Session
        </button>

      </div>

    </div>
  );
}
