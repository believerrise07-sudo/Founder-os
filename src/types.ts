/**
 * FounderOS TypeScript Type Definitions
 */

export type CategoryType = 'Agency' | 'SaaS' | 'Deen Discipline' | 'Digital Products' | 'Personal';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  currentStreak: number;
  bestStreak: number;
  weeklyScore: number;
  monthlyScore: number;
  totalTasksCompleted: number;
  joinedAt: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  category: CategoryType;
  completed: boolean;
  date: string; // YYYY-MM-DD
  difficulty: 'easy' | 'medium' | 'hard';
  xpReward: number;
}

export interface Habit {
  id: string;
  userId: string;
  title: string;
  description: string;
  freq: 'daily' | 'weekly';
  currentStreak: number;
  bestStreak: number;
  history: { [date: string]: boolean }; // YYYY-MM-DD -> completed (true/false)
  createdAt: string;
}

export interface WeeklyReview {
  id: string;
  userId: string;
  weekEnding: string; // YYYY-MM-DD (typically Sunday)
  wins: string[];
  failures: string[];
  lessons: string[];
  improvements: string[];
  createdAt: string;
}

export interface SundayPlanning {
  id: string;
  userId: string;
  weekStarting: string; // YYYY-MM-DD (typically Sunday/Monday)
  coreFocus: string;
  revenueGoal: string;
  primaryTask: string;
  highImpactTasks: string[];
  microGoals: string[];
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface StrategicGoal {
  id: string;
  userId: string;
  title: string;
  category: CategoryType;
  target: number;
  progress: number;
  deadline: string; // YYYY-MM-DD or Q3 2026 format
  completed: boolean;
}

export interface DatabaseState {
  profile: UserProfile;
  tasks: Task[];
  habits: Habit[];
  weeklyReviews: WeeklyReview[];
  sundayPlans: SundayPlanning[];
  achievements: Achievement[];
  goals: StrategicGoal[];
}


export interface AIAdvice {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  actionPlan: string[];
  coachingMessage: string;
}
