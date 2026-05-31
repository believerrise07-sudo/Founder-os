import { useState, useEffect, useMemo } from 'react';
import { DatabaseState, Task, Habit, WeeklyReview, SundayPlanning, Achievement, StrategicGoal } from './types';
import Sidebar from './components/Sidebar';
import AuthOverlay from './components/AuthOverlay';
import Heatmap from './components/Heatmap';
import ExecutionTracker from './components/ExecutionTracker';
import StrategicGoals from './components/StrategicGoals';
import HabitTracker from './components/HabitTracker';
import WeeklyReviewComponent from './components/WeeklyReview';
import SundayPlannerComponent from './components/SundayPlanner';
import AnalyticsView from './components/AnalyticsView';
import AICoach from './components/AICoach';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { 
  Building2, 
  Flame, 
  TrendingUp, 
  Award, 
  Sparkles, 
  Briefcase, 
  Code, 
  ChevronRight, 
  Trophy, 
  Timer,
  CheckCircle2,
  Lock,
  Compass
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const INITIAL_PROFILE = {
  id: "f9b172a6-8ff8",
  email: "believerrise07@gmail.com",
  fullName: "Productive Founder",
  level: 1,
  xp: 0,
  nextLevelXp: 1000,
  currentStreak: 0,
  bestStreak: 0,
  weeklyScore: 0,
  monthlyScore: 0,
  totalTasksCompleted: 0,
  joinedAt: "2026-05-31"
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true); // Logged in by default
  const [state, setState] = useState<DatabaseState | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [syncing, setSyncing] = useState<boolean>(false);
  
  const [levelUpMessage, setLevelUpMessage] = useState<string | null>(null);

  const todayStr = "2026-05-31";

  // Fetch full state from local full-stack server
  const loadState = async () => {
    try {
      const response = await fetch('/api/database');
      if (response.ok) {
        const data = await response.json();
        // Fallback safety for new goals field
        if (data && !data.goals) {
          data.goals = [
            {
              id: "g1",
              userId: data.profile?.id || "f9b172a6-8ff8",
              title: "Scale SaaS to $5,000 MRR",
              category: "SaaS",
              target: 5000,
              progress: 1200,
              deadline: "2026-06-30",
              completed: false
            },
            {
              id: "g2",
              userId: data.profile?.id || "f9b172a6-8ff8",
              title: "Acquire 3 Premium Agency Clients",
              category: "Agency",
              target: 3,
              progress: 1,
              deadline: "2026-06-15",
              completed: false
            },
            {
              id: "g3",
              userId: data.profile?.id || "f9b172a6-8ff8",
              title: "Fajr Prayer Consistency Streak",
              category: "Deen Discipline",
              target: 30,
              progress: 12,
              deadline: "2026-06-10",
              completed: false
            },
            {
              id: "g4",
              userId: data.profile?.id || "f9b172a6-8ff8",
              title: "Publish Operating Hub Notion Template",
              category: "Digital Products",
              target: 100,
              progress: 45,
              deadline: "2026-06-20",
              completed: false
            }
          ];
        }
        setState(data);
      }
    } catch (err) {
      console.error("Failed to load full-stack database state:", err);
    }
  };

  const loadSupabaseState = async (user: any) => {
    setSyncing(true);
    try {
      // 1. Fetch Profile
      let { data: profileData, error: profileError } = await supabase!
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError || !profileData) {
        const newProfile = {
          id: user.id,
          email: user.email || '',
          full_name: user.user_metadata?.full_name || 'Active Founder',
          avatar_url: user.user_metadata?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
          level: 1,
          xp: 0,
          next_level_xp: 1000,
          current_streak: 0,
          best_streak: 0,
          weekly_score: 0,
          monthly_score: 0,
          total_tasks_completed: 0,
          joined_at: new Date().toISOString()
        };
        await supabase!.from('profiles').insert([newProfile]);
        profileData = newProfile;
      }

      const profile = {
        id: profileData.id,
        email: profileData.email,
        fullName: profileData.full_name,
        avatarUrl: profileData.avatar_url,
        level: profileData.level,
        xp: profileData.xp,
        nextLevelXp: profileData.next_level_xp,
        currentStreak: profileData.current_streak,
        bestStreak: profileData.best_streak,
        weeklyScore: profileData.weekly_score,
        monthlyScore: profileData.monthly_score,
        totalTasksCompleted: profileData.total_tasks_completed,
        joinedAt: profileData.joined_at
      };

      // 2. Fetch Tasks
      const { data: tasksData } = await supabase!.from('tasks').select('*').eq('user_id', user.id);
      const tasks = (tasksData || []).map((t: any) => ({
        id: t.id,
        userId: t.user_id,
        title: t.title,
        category: t.category,
        completed: t.completed,
        date: t.date,
        difficulty: t.difficulty,
        xpReward: t.xp_reward
      }));

      // 3. Fetch Habits
      const { data: habitsData } = await supabase!.from('habits').select('*').eq('user_id', user.id);
      const habits = (habitsData || []).map((h: any) => ({
        id: h.id,
        userId: h.user_id,
        title: h.title,
        description: h.description,
        freq: h.freq,
        currentStreak: h.current_streak,
        bestStreak: h.best_streak,
        history: h.history || {},
        createdAt: h.created_at
      }));

      // 4. Fetch Weekly Reviews
      const { data: reviewsData } = await supabase!.from('weekly_reviews').select('*').eq('user_id', user.id);
      const weeklyReviews = (reviewsData || []).map((r: any) => ({
        id: r.id,
        userId: r.user_id,
        weekEnding: r.week_ending,
        wins: r.wins,
        failures: r.failures,
        lessons: r.lessons,
        improvements: r.improvements,
        createdAt: r.created_at
      }));

      // 5. Fetch Sunday Plans
      const { data: plansData } = await supabase!.from('sunday_plans').select('*').eq('user_id', user.id);
      const sundayPlans = (plansData || []).map((p: any) => ({
        id: p.id,
        userId: p.user_id,
        weekStarting: p.week_starting,
        coreFocus: p.core_focus,
        revenueGoal: p.revenue_goal,
        primaryTask: p.primary_task,
        highImpactTasks: p.high_impact_tasks,
        microGoals: p.micro_goals,
        createdAt: p.created_at
      }));

      // 6. Fetch Strategic Goals
      const { data: goalsData } = await supabase!.from('strategic_goals').select('*').eq('user_id', user.id);
      const goals = (goalsData || []).map((g: any) => ({
        id: g.id,
        userId: g.user_id,
        title: g.title,
        category: g.category,
        target: g.target,
        progress: g.progress,
        deadline: g.deadline,
        completed: g.completed
      }));

      // 7. Fetch Achievements
      const { data: achievementsData } = await supabase!.from('achievements').select('*').eq('user_id', user.id);
      const defaultAchievements = [
        { id: "a1", title: "Absolute Deep Work Focus", description: "Log 3 consecutive days of 100% tracker execution", xpReward: 350, icon: "Zap", unlocked: false },
        { id: "a2", title: "Faith & Execution Sync", description: "Maintain a 10-day streak on Deen Discipline", xpReward: 500, icon: "CheckCircle", unlocked: false },
        { id: "a3", title: "Revenue Architect", description: "Commit to a Sunday Plan with a revenue goal > $1000", xpReward: 300, icon: "DollarSign", unlocked: false },
        { id: "a4", title: "Operating Sovereign", description: "Ascend to Level 10 and launch 5 digital avenues", xpReward: 1000, icon: "Award", unlocked: false }
      ];

      const achievements = defaultAchievements.map(ach => {
        const found = (achievementsData || []).find((a: any) => a.id === ach.id);
        return {
          ...ach,
          unlocked: found ? found.unlocked : false,
          unlockedAt: found ? found.unlocked_at : undefined
        };
      });

      setState({
        profile,
        tasks,
        habits,
        weeklyReviews,
        sundayPlans,
        goals,
        achievements
      });

    } catch (err) {
      console.error("Failed to load Supabase cloud context:", err);
      loadState();
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    if (supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) {
          setIsAuthenticated(true);
          loadSupabaseState(session.user);
        } else {
          setIsAuthenticated(false);
          loadState();
        }
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session) {
          setIsAuthenticated(true);
          loadSupabaseState(session.user);
        } else {
          setIsAuthenticated(false);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    } else {
      const cachedAuth = localStorage.getItem('founder_logged_in') === 'true';
      setIsAuthenticated(cachedAuth);
      loadState();
    }
  }, []);

  // background database synchronizer
  const syncWithDatabase = async (updatedState: DatabaseState) => {
    setSyncing(true);
    try {
      await fetch('/api/database', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedState)
      });

      if (supabase) {
        const session = (await supabase.auth.getSession()).data.session;
        if (session) {
          const user = session.user;
          // Sync Profile
          const prof = updatedState.profile;
          await supabase.from('profiles').upsert({
            id: prof.id,
            email: prof.email,
            full_name: prof.fullName,
            avatar_url: prof.avatarUrl,
            level: prof.level,
            xp: prof.xp,
            next_level_xp: prof.nextLevelXp,
            current_streak: prof.currentStreak,
            best_streak: prof.bestStreak,
            weekly_score: prof.weeklyScore,
            monthly_score: prof.monthlyScore,
            total_tasks_completed: prof.totalTasksCompleted
          });

          // Sync Tasks
          if (updatedState.tasks.length > 0) {
            const tasksToUpsert = updatedState.tasks.map(t => ({
              id: t.id,
              user_id: user.id,
              title: t.title,
              category: t.category,
              completed: t.completed,
              date: t.date,
              difficulty: t.difficulty,
              xp_reward: t.xpReward
            }));
            await supabase.from('tasks').upsert(tasksToUpsert);
          }

          // Sync Habits
          if (updatedState.habits.length > 0) {
            const habitsToUpsert = updatedState.habits.map(h => ({
              id: h.id,
              user_id: user.id,
              title: h.title,
              description: h.description,
              freq: h.freq,
              current_streak: h.currentStreak,
              best_streak: h.bestStreak,
              history: h.history
            }));
            await supabase.from('habits').upsert(habitsToUpsert);
          }

          // Sync Weekly Reviews
          if (updatedState.weeklyReviews.length > 0) {
            const reviewsToUpsert = updatedState.weeklyReviews.map(r => ({
              id: r.id,
              user_id: user.id,
              week_ending: r.weekEnding,
              wins: r.wins,
              failures: r.failures,
              lessons: r.lessons,
              improvements: r.improvements
            }));
            await supabase.from('weekly_reviews').upsert(reviewsToUpsert);
          }

          // Sync Sunday Plans
          if (updatedState.sundayPlans.length > 0) {
            const plansToUpsert = updatedState.sundayPlans.map(p => ({
              id: p.id,
              user_id: user.id,
              week_starting: p.weekStarting,
              core_focus: p.coreFocus,
              revenue_goal: p.revenueGoal,
              primary_task: p.primaryTask,
              high_impact_tasks: p.highImpactTasks,
              micro_goals: p.microGoals
            }));
            await supabase.from('sunday_plans').upsert(plansToUpsert);
          }

          // Sync Goals
          if (updatedState.goals && updatedState.goals.length > 0) {
            const goalsToUpsert = updatedState.goals.map(g => ({
              id: g.id,
              user_id: user.id,
              title: g.title,
              category: g.category,
              target: g.target,
              progress: g.progress,
              deadline: g.deadline,
              completed: g.completed
            }));
            await supabase.from('strategic_goals').upsert(goalsToUpsert);
          }

          // Sync Achievements
          if (updatedState.achievements.length > 0) {
            const achievementsToUpsert = updatedState.achievements.map(a => ({
              id: a.id,
              user_id: user.id,
              unlocked: a.unlocked,
              unlocked_at: a.unlockedAt || null
            }));
            await supabase.from('achievements').upsert(achievementsToUpsert);
          }
        }
      }
    } catch (err) {
      console.error("Failed to sync structural state:", err);
    } finally {
      setSyncing(false);
    }
  };

  const handleAuthComplete = (authDetails: any) => {
    if (!state) return;
    const updatedProfile = {
      ...state.profile,
      email: authDetails.email,
      fullName: authDetails.fullName,
      avatarUrl: authDetails.avatarUrl
    };
    
    const updatedState = {
      ...state,
      profile: updatedProfile
    };

    setState(updatedState);
    setIsAuthenticated(true);
    localStorage.setItem('founder_logged_in', 'true');
    syncWithDatabase(updatedState);
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    localStorage.removeItem('founder_logged_in');
  };

  // Leveling up engine logic (strictly functional, awards XP)
  const addXp = (amount: number, customState = state) => {
    if (!customState) return customState;
    const profile = { ...customState.profile };
    let currentXp = profile.xp + amount;
    let currentLevel = profile.level;
    let nextLevelNeeded = profile.nextLevelXp;
    let leveledUp = false;

    while (currentXp >= nextLevelNeeded) {
      currentXp -= nextLevelNeeded;
      currentLevel += 1;
      nextLevelNeeded = Math.round(nextLevelNeeded * 1.5);
      leveledUp = true;
    }

    profile.xp = currentXp;
    profile.level = currentLevel;
    profile.nextLevelXp = nextLevelNeeded;

    if (leveledUp) {
      setLevelUpMessage(`Ascended to LEVEL ${currentLevel} OPERATOR! Deep focus capabilities increased.`);
      setTimeout(() => setLevelUpMessage(null), 5000);
    }

    return {
      ...customState,
      profile
    };
  };

  // Create task action
  const handleAddTask = (taskData: Omit<Task, 'id' | 'userId' | 'date'>) => {
    if (!state) return;

    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}`,
      userId: state.profile.id,
      date: todayStr
    };

    let updatedState = {
      ...state,
      tasks: [newTask, ...state.tasks]
    };

    // Award minor XP for logging task structure
    updatedState = addXp(15, updatedState) as DatabaseState;

    setState(updatedState);
    syncWithDatabase(updatedState);
  };

  // Toggle checklist task completed path
  const handleToggleTask = (id: string) => {
    if (!state) return;

    const taskIndex = state.tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return;

    const updatedTasks = [...state.tasks];
    const task = { ...updatedTasks[taskIndex] };
    const oldCompleted = task.completed;
    task.completed = !task.completed;
    updatedTasks[taskIndex] = task;

    let updatedState = {
      ...state,
      tasks: updatedTasks
    };

    // Adjust XP dynamically based on difficulty
    if (task.completed && !oldCompleted) {
      updatedState = addXp(task.xpReward, updatedState) as DatabaseState;
      updatedState.profile.totalTasksCompleted += 1;

      // Unlock 'Deep Focus Catalyst' achievement if we complete 3 tasks today
      const todayCompleted = updatedState.tasks.filter(t => t.date === todayStr && t.completed).length;
      if (todayCompleted >= 3) {
        const achIndex = updatedState.achievements.findIndex(a => a.id === 'a1');
        if (achIndex !== -1 && !updatedState.achievements[achIndex].unlocked) {
          const updatedAchievements = [...updatedState.achievements];
          updatedAchievements[achIndex] = {
            ...updatedAchievements[achIndex],
            unlocked: true,
            unlockedAt: new Date().toISOString()
          };
          updatedState = {
            ...updatedState,
            achievements: updatedAchievements
          };
          updatedState = addXp(350, updatedState) as DatabaseState; // award reward
        }
      }
    } else if (!task.completed && oldCompleted) {
      // deduct if revoked
      updatedState.profile.totalTasksCompleted = Math.max(0, updatedState.profile.totalTasksCompleted - 1);
      const profile = { ...updatedState.profile };
      profile.xp = Math.max(0, profile.xp - task.xpReward);
      updatedState.profile = profile;
    }

    setState(updatedState);
    syncWithDatabase(updatedState);
  };

  const handleDeleteTask = (id: string) => {
    if (!state) return;

    const updatedTasks = state.tasks.filter(t => t.id !== id);
    const updatedState = {
      ...state,
      tasks: updatedTasks
    };

    setState(updatedState);
    syncWithDatabase(updatedState);
  };

  // Habits core setup
  const handleAddHabit = (habitData: Omit<Habit, 'id' | 'userId' | 'currentStreak' | 'bestStreak' | 'history' | 'createdAt'>) => {
    if (!state) return;

    const newHabit: Habit = {
      ...habitData,
      id: `habit-${Date.now()}`,
      userId: state.profile.id,
      currentStreak: 0,
      bestStreak: 0,
      history: {},
      createdAt: todayStr
    };

    let updatedState = {
      ...state,
      habits: [...state.habits, newHabit]
    };

    updatedState = addXp(50, updatedState) as DatabaseState;

    setState(updatedState);
    syncWithDatabase(updatedState);
  };

  // Recalculates consecutive streaks looking backwards from today
  const calculateStreak = (history: Record<string, boolean>, today: string) => {
    const dates = Object.keys(history).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    if (dates.length === 0) return 0;

    let current = new Date(today);
    let streak = 0;

    // Check today or yesterday as first block
    const todayFormatted = current.toISOString().split('T')[0];
    const yesterday = new Date(current);
    yesterday.setDate(current.getDate() - 1);
    const yesterdayFormatted = yesterday.toISOString().split('T')[0];

    let startCheckingDate = current;
    if (!history[todayFormatted] && !history[yesterdayFormatted]) {
      return 0; // broken streak
    } else if (!history[todayFormatted] && history[yesterdayFormatted]) {
      startCheckingDate = yesterday;
    }

    while (true) {
      const formatted = startCheckingDate.toISOString().split('T')[0];
      if (history[formatted] === true) {
        streak++;
        startCheckingDate.setDate(startCheckingDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  const handleToggleHabitDay = (id: string, date: string) => {
    if (!state) return;

    const habitIndex = state.habits.findIndex(h => h.id === id);
    if (habitIndex === -1) return;

    const updatedHabits = [...state.habits];
    const habit = { ...updatedHabits[habitIndex] };
    const checked = habit.history[date] === true;
    
    habit.history[date] = !checked;
    
    // Recalculate streak points
    const currentStreak = calculateStreak(habit.history, todayStr);
    habit.currentStreak = currentStreak;
    habit.bestStreak = Math.max(habit.bestStreak, currentStreak);

    updatedHabits[habitIndex] = habit;

    let updatedState = {
      ...state,
      habits: updatedHabits
    };

    // minor XP reward for discipline
    if (!checked) {
      updatedState = addXp(30, updatedState) as DatabaseState;
    }

    // Check Faith & Execution Sync achievement (Deen Discipline streak of 10+)
    if (habit.title.toLowerCase().includes('deen') && habit.currentStreak >= 10) {
      const achIndex = updatedState.achievements.findIndex(a => a.id === 'a2');
      if (achIndex !== -1 && !updatedState.achievements[achIndex].unlocked) {
        const updatedAchievements = [...updatedState.achievements];
        updatedAchievements[achIndex] = {
          ...updatedAchievements[achIndex],
          unlocked: true,
          unlockedAt: new Date().toISOString()
        };
        updatedState = {
          ...updatedState,
          achievements: updatedAchievements
        };
        updatedState = addXp(500, updatedState) as DatabaseState;
      }
    }

    setState(updatedState);
    syncWithDatabase(updatedState);
  };

  const handleDeleteHabit = async (id: string) => {
    if (!state) return;

    const updatedHabits = state.habits.filter(h => h.id !== id);
    const updatedState = {
      ...state,
      habits: updatedHabits
    };

    setState(updatedState);
    syncWithDatabase(updatedState);

    if (supabase) {
      await supabase.from('habits').delete().eq('id', id);
    }
  };

  // Strategic Goals engine actions
  const handleAddGoal = (goalData: Omit<StrategicGoal, 'id' | 'userId' | 'completed'>) => {
    if (!state) return;

    const newGoal: StrategicGoal = {
      ...goalData,
      id: `goal-${Date.now()}`,
      userId: state.profile.id,
      completed: false
    };

    let updatedState = {
      ...state,
      goals: [newGoal, ...(state.goals || [])]
    };

    updatedState = addXp(50, updatedState) as DatabaseState;

    setState(updatedState);
    syncWithDatabase(updatedState);
  };

  const handleUpdateGoalProgress = (id: string, progress: number) => {
    if (!state) return;

    const goalIndex = (state.goals || []).findIndex(g => g.id === id);
    if (goalIndex === -1) return;

    const updatedGoals = [...(state.goals || [])];
    const goal = { ...updatedGoals[goalIndex] };
    const oldCompleted = goal.completed;
    
    goal.progress = progress;
    goal.completed = progress >= goal.target;

    updatedGoals[goalIndex] = goal;

    let updatedState = {
      ...state,
      goals: updatedGoals
    };

    if (goal.completed && !oldCompleted) {
      updatedState = addXp(350, updatedState) as DatabaseState;
    } else if (!goal.completed && oldCompleted) {
      const profile = { ...updatedState.profile };
      profile.xp = Math.max(0, profile.xp - 350);
      updatedState.profile = profile;
    }

    setState(updatedState);
    syncWithDatabase(updatedState);
  };

  const handleToggleGoalComplete = (id: string) => {
    if (!state) return;

    const goalIndex = (state.goals || []).findIndex(g => g.id === id);
    if (goalIndex === -1) return;

    const updatedGoals = [...(state.goals || [])];
    const goal = { ...updatedGoals[goalIndex] };
    const oldCompleted = goal.completed;
    
    goal.completed = !goal.completed;
    if (goal.completed) {
      goal.progress = goal.target;
    } else {
      goal.progress = 0;
    }

    updatedGoals[goalIndex] = goal;

    let updatedState = {
      ...state,
      goals: updatedGoals
    };

    if (goal.completed && !oldCompleted) {
      updatedState = addXp(350, updatedState) as DatabaseState;
    } else if (!goal.completed && oldCompleted) {
      const profile = { ...updatedState.profile };
      profile.xp = Math.max(0, profile.xp - 350);
      updatedState.profile = profile;
    }

    setState(updatedState);
    syncWithDatabase(updatedState);
  };

  const handleDeleteGoal = async (id: string) => {
    if (!state) return;

    const updatedGoals = (state.goals || []).filter(g => g.id !== id);
    const updatedState = {
      ...state,
      goals: updatedGoals
    };

    setState(updatedState);
    syncWithDatabase(updatedState);

    if (supabase) {
      await supabase.from('strategic_goals').delete().eq('id', id);
    }
  };

  // Weekly reviews system save
  const handleSaveReview = (reviewData: Omit<WeeklyReview, 'id' | 'userId' | 'createdAt'>) => {
    if (!state) return;

    const newReview: WeeklyReview = {
      ...reviewData,
      id: `review-${Date.now()}`,
      userId: state.profile.id,
      createdAt: new Date().toISOString()
    };

    let updatedState = {
      ...state,
      weeklyReviews: [...state.weeklyReviews, newReview]
    };

    updatedState = addXp(300, updatedState) as DatabaseState;

    setState(updatedState);
    syncWithDatabase(updatedState);
  };

  // Sunday plans save
  const handleSavePlan = (planData: Omit<SundayPlanning, 'id' | 'userId' | 'createdAt'>) => {
    if (!state) return;

    const newPlan: SundayPlanning = {
      ...planData,
      id: `plan-${Date.now()}`,
      userId: state.profile.id,
      createdAt: new Date().toISOString()
    };

    let updatedState = {
      ...state,
      sundayPlans: [...state.sundayPlans, newPlan]
    };

    updatedState = addXp(150, updatedState) as DatabaseState;

    // Check achievement unlock for high revenue goal
    if (parseFloat(newPlan.revenueGoal) >= 1000) {
      const achIndex = updatedState.achievements.findIndex(a => a.id === 'a3');
      if (achIndex !== -1 && !updatedState.achievements[achIndex].unlocked) {
        const updatedAchievements = [...updatedState.achievements];
        updatedAchievements[achIndex] = {
          ...updatedAchievements[achIndex],
          unlocked: true,
          unlockedAt: new Date().toISOString()
        };
        updatedState = {
          ...updatedState,
          achievements: updatedAchievements
        };
        updatedState = addXp(300, updatedState) as DatabaseState;
      }
    }

    setState(updatedState);
    syncWithDatabase(updatedState);
  };

  // Compute metrics for the Command Center Dashboard
  const dashboardStats = useMemo(() => {
    if (!state) return null;

    // Today's total tasks
    const todayTasks = state.tasks.filter(t => t.date === todayStr);
    const completedToday = todayTasks.filter(t => t.completed).length;
    const progressToday = todayTasks.length > 0 ? Math.round((completedToday / todayTasks.length) * 100) : 0;

    // Weekly and Monthly Score models (simulated from completion history)
    const sevenDaysAgo = new Date(todayStr);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const thisWeekTasks = state.tasks.filter(t => new Date(t.date) >= sevenDaysAgo);
    const completedWeek = thisWeekTasks.filter(t => t.completed).length;
    const weeklyScore = thisWeekTasks.length > 0 ? Math.round((completedWeek / thisWeekTasks.length) * 100) : 85; // fallbacks to seed average

    const thirtyDaysAgo = new Date(todayStr);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thisMonthTasks = state.tasks.filter(t => new Date(t.date) >= thirtyDaysAgo);
    const completedMonth = thisMonthTasks.filter(t => t.completed).length;
    const monthlyScore = thisMonthTasks.length > 0 ? Math.round((completedMonth / thisMonthTasks.length) * 100) : 82;

    return {
      totalTasks: todayTasks.length,
      completedToday,
      progressToday,
      weeklyScore,
      monthlyScore
    };
  }, [state, todayStr]);

  // Loading indicator for fetching DB initially
  if (!state) {
    return (
      <div className="min-h-screen bg-[#09090B] flex flex-col items-center justify-center font-mono relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-purple-500/5 rounded-full blur-3xl" />
        <div className="text-center space-y-4 relative z-10">
          <div className="w-10 h-10 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest leading-none">FounderOS Kernel Online...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#09090B] via-[#0E0E11] to-[#070709] text-slate-200 flex flex-col lg:flex-row relative overflow-x-hidden font-sans">
      
      {/* LEVEL UP NOTIFIER POPUP */}
      <AnimatePresence>
        {levelUpMessage && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -40, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[#0a0a0f] border border-indigo-500/80 px-6 py-4 rounded-xl shadow-2xl shadow-indigo-500/10 flex items-center gap-4 text-left max-w-md w-full"
          >
            <span className="p-2.5 bg-indigo-505/20 text-indigo-400 rounded-xl">
              <Trophy className="w-6 h-6 animate-bounce" />
            </span>
            <div>
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400">Level Ascended</h4>
              <p className="text-xs text-neutral-300 leading-normal mt-0.5 font-sans font-medium">{levelUpMessage}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          <motion.div key="auth-wrapper" className="w-full">
            <AuthOverlay 
              onAuthComplete={handleAuthComplete} 
              defaultEmail={state?.profile.email || "believerrise07@gmail.com"} 
            />
          </motion.div>
        ) : (
          <motion.div 
            key="dashboard-wrapper" 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="w-full flex flex-col lg:flex-row"
          >
            {/* Sidebar Left side */}
            <Sidebar 
              profile={state.profile} 
              achievements={state.achievements} 
              activeTab={activeTab} 
              setActiveTab={setActiveTab}
              onLogout={handleLogout}
            />

            {/* Core Viewport Right hand side */}
            <div className="flex-1 min-h-screen max-h-screen overflow-y-auto px-4 py-6 md:px-8 space-y-6 relative">
              
              {/* Header metadata bar */}
              <div className="flex justify-between items-center pb-3 border-b border-neutral-900/40">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-neutral-500" />
                  <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">FOUNDEROS SEC_CONNECT</span>
                </div>

                <div className="flex items-center gap-3">
                  {syncing && (
                    <span className="text-[9px] font-mono text-indigo-500 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-indigo-500 animate-ping rounded-full shrink-0" />
                      MEMDISK SYNCING
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-neutral-500">UTC 2026-05-31</span>
                </div>
              </div>

              {/* ROUTER CONTENT SELECT */}
              <AnimatePresence mode="wait">
                {activeTab === 'dashboard' && (
                  <motion.div
                    key="command-tab"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="space-y-6"
                  >
                    {/* Welcome Title */}
                    <div>
                      <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white mb-1">Command Dashboard</h2>
                      <p className="text-neutral-400 text-xs font-sans">Strategic progress telemetry and active metrics. Welcome back, Founder.</p>
                    </div>

                    {/* Dashboard metrics grid */}
                    {dashboardStats && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                          { label: 'Today\'s Progress', value: `${dashboardStats.progressToday}%`, desc: `${dashboardStats.completedToday}/${dashboardStats.totalTasks} goals cleared`, color: 'text-indigo-400' },
                          { label: 'Current Streak', value: `${state.profile.currentStreak} Days`, desc: `Best: ${state.profile.bestStreak} Days`, color: 'text-orange-400' },
                          { label: 'Weekly Performance', value: `${dashboardStats.weeklyScore}%`, desc: 'Active week consistency rate', color: 'text-cyan-400' },
                          { label: 'Monthly Performance', value: `${dashboardStats.monthlyScore}%`, desc: 'Average historical metrics', color: 'text-emerald-400' }
                        ].map((stat, i) => (
                          <div key={i} className="bg-white/5 backdrop-blur-md border border-white/10 p-5 rounded-2xl flex flex-col justify-between h-28 shadow-lg shadow-black/10 hover:border-white/20 transition-all duration-300">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">{stat.label}</span>
                            <div className="mt-2 text-left">
                              <span className={`text-2xl font-mono font-bold block ${stat.color} leading-none`}>{stat.value}</span>
                              <span className="text-[10px] text-slate-400 block mt-1.5 leading-tight">{stat.desc}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Continuous Heatmap component */}
                    <Heatmap tasks={state.tasks} />

                    {/* Action Panel section row */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-6">
                      
                      {/* Left: Current focus card */}
                      <div className="md:col-span-7 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[220px] shadow-lg shadow-black/10 hover:border-white/10 transition-all duration-300">
                        <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                        <div>
                          <div className="text-[9px] font-mono uppercase tracking-wider text-indigo-400 font-bold mb-1">Active Sunday Objectives</div>
                          <h3 className="text-base font-bold text-white tracking-tight">
                            {state.sundayPlans.length > 0 ? state.sundayPlans[state.sundayPlans.length - 1].coreFocus : "Establish Weekly Core Focus"}
                          </h3>
                        </div>

                        {state.sundayPlans.length > 0 ? (
                          <div className="space-y-2 mt-4">
                            <span className="text-[10px] font-mono text-slate-400 block uppercase font-semibold">Critical Sovereign Path:</span>
                            <p className="text-xs text-slate-200 leading-relaxed italic select-text">
                              "{state.sundayPlans[state.sundayPlans.length - 1].primaryTask}"
                            </p>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500 mt-4 leading-relaxed">No strategic blueprint logged for upcoming weeks. Draft a Sunday plan to orient daily execution trackers.</p>
                        )}

                        <div className="pt-4 border-t border-white/5 mt-4 flex justify-between items-center text-[10px] font-mono text-slate-500">
                          <span>GOAL REVENUE: ${state.sundayPlans.length > 0 ? state.sundayPlans[state.sundayPlans.length - 1].revenueGoal : '0'}</span>
                          <button 
                            onClick={() => setActiveTab('sunday')}
                            className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                          >
                            Planning Center <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Right: Quick actions discipline check */}
                      <div className="md:col-span-5 bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-2xl p-6 flex flex-col justify-between min-h-[220px] shadow-lg shadow-black/10 hover:border-white/10 transition-all duration-300">
                        <div>
                          <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold mb-2">Discipline Contract Feed</div>
                          <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                            {state.habits.slice(0, 3).map((hab) => {
                              const isHappening = hab.history[todayStr] === true;
                              return (
                                <div key={hab.id} className="flex justify-between items-center text-xs text-slate-200 border-b border-white/[0.02] py-2 last:border-0">
                                  <span className="truncate leading-none">{hab.title}</span>
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-[10px] text-orange-400 font-bold shrink-0">{hab.currentStreak}d</span>
                                    <button
                                      onClick={() => handleToggleHabitDay(hab.id, todayStr)}
                                      className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 text-white cursor-pointer transition-all ${
                                        isHappening ? 'bg-orange-500/20 border-orange-500/50 text-orange-400 shadow-sm shadow-orange-500/10' : 'bg-white/5 border-white/10 hover:border-white/20'
                                      }`}
                                    >
                                      {isHappening && <CheckCircle2 className="w-3.5 h-3.5 text-orange-400" />}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                            {state.habits.length === 0 && (
                              <p className="text-[10px] font-mono text-neutral-600 mt-2">No active habits logged.</p>
                            )}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-white/5 flex justify-between items-center text-[10px] font-mono text-slate-500">
                          <span>ACTIVE DISCIPLINE</span>
                          <button 
                            onClick={() => setActiveTab('habits')}
                            className="text-orange-400 hover:text-orange-300 flex items-center gap-1 cursor-pointer"
                          >
                            Habits Studio <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                    </div>
                  </motion.div>
                )}

                {activeTab === 'tracker' && (
                  <motion.div
                    key="tracker-tab"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    <ExecutionTracker 
                      tasks={state.tasks} 
                      onAddTask={handleAddTask} 
                      onToggleTask={handleToggleTask} 
                      onDeleteTask={handleDeleteTask}
                    />
                  </motion.div>
                )}

                {activeTab === 'goals' && (
                  <motion.div
                    key="goals-tab"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    <StrategicGoals 
                      goals={state.goals || []} 
                      onAddGoal={handleAddGoal} 
                      onUpdateGoalProgress={handleUpdateGoalProgress} 
                      onToggleGoalComplete={handleToggleGoalComplete} 
                      onDeleteGoal={handleDeleteGoal}
                    />
                  </motion.div>
                )}

                {activeTab === 'habits' && (
                  <motion.div
                    key="habits-tab"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    <HabitTracker 
                      habits={state.habits} 
                      onAddHabit={handleAddHabit} 
                      onToggleHabitDay={handleToggleHabitDay} 
                      onDeleteHabit={handleDeleteHabit}
                    />
                  </motion.div>
                )}

                {activeTab === 'review' && (
                  <motion.div
                    key="review-tab"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    <WeeklyReviewComponent 
                      reviews={state.weeklyReviews} 
                      onSaveReview={handleSaveReview}
                    />
                  </motion.div>
                )}

                {activeTab === 'sunday' && (
                  <motion.div
                    key="sunday-tab"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    <SundayPlannerComponent 
                      plans={state.sundayPlans} 
                      onSavePlan={handleSavePlan}
                    />
                  </motion.div>
                )}

                {activeTab === 'analytics' && (
                  <motion.div
                    key="analytics-tab"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    <AnalyticsView tasks={state.tasks} habits={state.habits} />
                  </motion.div>
                )}

                {activeTab === 'coach' && (
                  <motion.div
                    key="coach-tab"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    <AICoach 
                      profile={state.profile} 
                      tasks={state.tasks} 
                      habits={state.habits} 
                      weeklyReviews={state.weeklyReviews} 
                      sundayPlans={state.sundayPlans}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
