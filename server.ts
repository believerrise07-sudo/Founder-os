import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Path to store our persistent JSON database
const DB_PATH = path.join(process.cwd(), "assets", "founder_db.json");

// Helper to ensure assets folder exists
function ensureDirectoryExistence(filePath: string) {
  const dirname = path.dirname(filePath);
  if (fs.existsSync(dirname)) {
    return true;
  }
  ensureDirectoryExistence(dirname);
  fs.mkdirSync(dirname);
}

// Generate premium seed data for historical purposes if none exists
function generateSeedDatabase() {
  const categories: Array<'Agency' | 'SaaS' | 'Deen Discipline' | 'Digital Products' | 'Personal'> = [
    'Agency', 'SaaS', 'Deen Discipline', 'Digital Products', 'Personal'
  ];
  
  const seedDB: any = {
    profile: {
      id: "f9b172a6-8ff8",
      email: "believerrise07@gmail.com",
      fullName: "Productive Founder",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
      level: 4,
      xp: 2200,
      nextLevelXp: 5000,
      currentStreak: 12,
      bestStreak: 21,
      weeklyScore: 88,
      monthlyScore: 82,
      totalTasksCompleted: 147,
      joinedAt: "2026-05-01T00:00:00Z"
    },
    tasks: [],
    habits: [
      {
        id: "h1",
        userId: "f9b172a6-8ff8",
        title: "3 Hours Deep Work Focus",
        description: "No phone, block notifications, single-tasking",
        freq: "daily",
        currentStreak: 8,
        bestStreak: 15,
        history: {},
        createdAt: "2026-05-01"
      },
      {
        id: "h2",
        userId: "f9b172a6-8ff8",
        title: "Deen Discipline: Fajr Prayer",
        description: "Focus, discipline & establishing gratitude",
        freq: "daily",
        currentStreak: 12,
        bestStreak: 25,
        history: {},
        createdAt: "2026-05-01"
      },
      {
        id: "h3",
        userId: "f9b172a6-8ff8",
        title: "Share Brand & Growth Insights",
        description: "Build in public: Post daily value on social channels",
        freq: "daily",
        currentStreak: 5,
        bestStreak: 9,
        history: {},
        createdAt: "2026-05-01"
      },
      {
        id: "h4",
        userId: "f9b172a6-8ff8",
        title: "SaaS Latency & Churn Cohorts Audit",
        description: "Check database index latency & customer cohorts",
        freq: "weekly",
        currentStreak: 3,
        bestStreak: 5,
        history: {},
        createdAt: "2026-05-01"
      }
    ],
    weeklyReviews: [
      {
        id: "r1",
        userId: "f9b172a6-8ff8",
        weekEnding: "2026-05-24",
        wins: [
          "Published SaaS landing page layout after intensive design refining",
          "Maintained absolute daily Fajr on time",
          "Initiated 12 automated agency cold outreach channels"
        ],
        failures: [
          "Succumbed to late-night coding spikes, displacing optimal sleep windows twice",
          "Spent 2 critical execution hours on low-value platform visual modifications"
        ],
        lessons: [
          "A structured screen-off routine at 22:00 is essential for sustaining elite morning executive focus",
          "Personalized cold email campaigns outperform wide-net generic outreach strategies"
        ],
        improvements: [
          "Install strict client blockers on secondary devices before 21:30",
          "Lock in high-impact Sunday targets directly with my daily task queues"
        ],
        createdAt: "2026-05-24T18:00:00Z"
      }
    ],
    sundayPlans: [
      {
        id: "p1",
        userId: "f9b172a6-8ff8",
        weekStarting: "2026-05-25",
        coreFocus: "Onboard initial 5 SaaS premium accounts",
        revenueGoal: "1500",
        primaryTask: "Secure Stripe testing flow & launch dashboard pricing gates",
        highImpactTasks: [
          "Activate agency outbound sequences for tier-1 prospects",
          "Draft case-study blueprint for a digital agency pitch",
          "Review product feedback loop and log early telemetry metrics"
        ],
        microGoals: [
          "Host 2 face-to-face feedback sessions with sandbox users",
          "Dedicate 45 minutes daily to strategic business operations reading",
          "Maintain peak physical recovery metrics"
        ],
        createdAt: "2026-05-25T11:00:00Z"
      }
    ],
    achievements: [
      {
        id: "a1",
        title: "Absolute Deep Work Focus",
        description: "Log 3 consecutive days of 100% tracker execution",
        xpReward: 350,
        icon: "Zap",
        unlocked: true,
        unlockedAt: "2026-05-18T10:00:00Z"
      },
      {
        id: "a2",
        title: "Faith & Execution Sync",
        description: "Maintain a 10-day streak on Deen Discipline",
        xpReward: 500,
        icon: "CheckCircle",
        unlocked: true,
        unlockedAt: "2026-05-25T08:00:00Z"
      },
      {
        id: "a3",
        title: "Revenue Architect",
        description: "Commit to a Sunday Plan with a revenue goal > $1000",
        xpReward: 300,
        icon: "DollarSign",
        unlocked: true,
        unlockedAt: "2026-05-25T11:05:00Z"
      },
      {
        id: "a4",
        title: "Operating Sovereign",
        description: "Ascend to Level 10 and launch 5 digital avenues",
        xpReward: 1000,
        icon: "Award",
        unlocked: false
      }
    ],
    goals: [
      {
        id: "g1",
        userId: "f9b172a6-8ff8",
        title: "Scale SaaS to $5,000 MRR",
        category: "SaaS",
        target: 5000,
        progress: 1200,
        deadline: "2026-06-30",
        completed: false
      },
      {
        id: "g2",
        userId: "f9b172a6-8ff8",
        title: "Acquire 3 Premium Agency Clients",
        category: "Agency",
        target: 3,
        progress: 1,
        deadline: "2026-06-15",
        completed: false
      },
      {
        id: "g3",
        userId: "f9b172a6-8ff8",
        title: "Fajr Prayer Consistency Streak",
        category: "Deen Discipline",
        target: 30,
        progress: 12,
        deadline: "2026-06-10",
        completed: false
      },
      {
        id: "g4",
        userId: "f9b172a6-8ff8",
        title: "Publish Operating Hub Notion Template",
        category: "Digital Products",
        target: 100,
        progress: 45,
        deadline: "2026-06-20",
        completed: false
      }
    ]
  };

  // Generate historical task data for the last 30 days to build a beautiful GitHub style heatmap!
  const today = new Date("2026-05-31");
  let totalTasks = 0;
  
  for (let i = 29; i >= 0; i--) {
    const historicalDate = new Date(today);
    historicalDate.setDate(today.getDate() - i);
    const dateStr = historicalDate.toISOString().split('T')[0];
    
    // Seed tasks for each day
    // Vary density of tasks per day (0 to 6 completed)
    const seedTasksCount = Math.floor(Math.random() * 5) + 2; // 2 to 6 tasks
    
    for (let t = 0; t < seedTasksCount; t++) {
      const idx = (i * 7 + t) % categories.length;
      const category = categories[idx];
      const completed = Math.random() > 0.15; // 85% completion rate for premium performance feel!
      
      const taskTitles: Record<string, string[]> = {
        'Agency': ["Setup warm outbound lists", "Conduct client discovery session", "Refine consulting proposal structure", "Optimize agency billing engine"],
        'SaaS': ["Optimize query indexes", "Write core auth hooks", "Test telemetry events", "Integrate checkout webhooks"],
        'Deen Discipline': ["Fajr prayer on time", "Read translation of 5 verses", "Evening Adhkar of protection", "Duhur/Asr prayer focus"],
        'Digital Products': ["Edit cohort module 3 layout", "Write copy for Notion operating hub", "Draft email newsletter preview", "Re-export audio for focus guide"],
        'Personal': ["Weight training session", "Sip 3.5 liters pure water", "Clean/declutter operational desk", "45 minutes offline focus reading"]
      };

      const titleList = taskTitles[category];
      const title = titleList[Math.floor(Math.random() * titleList.length)] + ` (${t + 1})`;
      
      seedDB.tasks.push({
        id: `t-seed-${i}-${t}`,
        userId: "f9b172a6-8ff8",
        title,
        category,
        completed,
        date: dateStr,
        difficulty: t % 3 === 0 ? 'hard' : (t % 3 === 1 ? 'medium' : 'easy'),
        xpReward: t % 3 === 0 ? 150 : (t % 3 === 1 ? 100 : 50)
      });

      if (completed) {
        totalTasks++;
      }
    }

    // Populate habit history for daily items
    seedDB.habits.forEach((habit: any) => {
      if (habit.freq === 'daily') {
        // 80% completion rate for habits
        habit.history[dateStr] = Math.random() > 0.2;
      } else if (habit.freq === 'weekly' && historicalDate.getDay() === 0) {
        // Sunday weekly habit check
        habit.history[dateStr] = Math.random() > 0.15;
      }
    });
  }

  seedDB.profile.totalTasksCompleted = totalTasks;
  return seedDB;
}

// Read database from file or generate dynamic seed if empty
function loadDatabase() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      console.log("No existing database file found. Generating seed data...");
      const seedData = generateSeedDatabase();
      ensureDirectoryExistence(DB_PATH);
      fs.writeFileSync(DB_PATH, JSON.stringify(seedData, null, 2), "utf8");
      return seedData;
    }
    const data = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Failed to read database file: ", err);
    return generateSeedDatabase();
  }
}

// Save database state
function saveDatabase(data: any) {
  try {
    ensureDirectoryExistence(DB_PATH);
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch (err) {
    console.error("Failed to write to database file: ", err);
    return false;
  }
}

// APIs
app.get("/api/database", (req, res) => {
  const db = loadDatabase();
  res.json(db);
});

app.post("/api/database", (req, res) => {
  const success = saveDatabase(req.body);
  if (success) {
    res.json({ status: "success", message: "Database synchronized successfully" });
  } else {
    res.status(500).json({ status: "error", message: "Database sync failed" });
  }
});

// AI Performance Coach Endpoint
app.post("/api/coach", async (req, res) => {
  try {
    const { profile, tasks, habits, weeklyReviews, sundayPlans } = req.body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      return res.status(400).json({
        status: "error",
        message: "Gemini API Key is not configured. Please supply GEMINI_API_KEY in the Secrets panel."
      });
    }

    // Format metrics summary for prompt
    const recentTasks = tasks?.slice(-15) || [];
    const completedTasksNum = tasks?.filter((t: any) => t.completed)?.length || 0;
    const totalTasksNum = tasks?.length || 0;
    const completionRate = totalTasksNum > 0 ? Math.round((completedTasksNum / totalTasksNum) * 100) : 0;
    
    const habitsSummary = habits?.map((h: any) => {
      const historyDays = Object.values(h.history || {});
      const completedCount = historyDays.filter(Boolean).length;
      const rate = historyDays.length > 0 ? Math.round((completedCount / historyDays.length) * 100) : 0;
      return `${h.title} (${rate}% success, current streak: ${h.currentStreak})`;
    }).join("\n") || "";

    const formatReview = (review: any) => {
      if (!review) return "None";
      return `Week ending: ${review.weekEnding}\nWins: ${review.wins?.join("; ")}\nFailures: ${review.failures?.join("; ")}\nLessons: ${review.lessons?.join("; ")}\nImprovements: ${review.improvements?.join("; ")}`;
    };

    const latestReview = weeklyReviews && weeklyReviews.length > 0 ? formatReview(weeklyReviews[weeklyReviews.length - 1]) : "None";
    const latestPlan = sundayPlans && sundayPlans.length > 0 ? `Core Focus: ${sundayPlans[sundayPlans.length - 1].coreFocus}\nRevenue Goal: $${sundayPlans[sundayPlans.length - 1].revenueGoal}\nPrimary Task: ${sundayPlans[sundayPlans.length - 1].primaryTask}` : "None";

    const prompt = `
      You are Core-OS AI, an elite productivity performance coach for high-stakes entrepreneurs. 
      Analyze the founder's recent execution data and write a tailored performance diagnostics card.
      
      FOUNDER PROFILE:
      - Name: ${profile?.fullName || "Founder"}
      - Level: ${profile?.level} (XP: ${profile?.xp}/${profile?.nextLevelXp})
      - Streak: ${profile?.currentStreak} days
      - Total Completed Tasks: ${profile?.totalTasksCompleted}
      
      METRICS:
      - Current task list completion: ${completionRate}% (${completedTasksNum}/${totalTasksNum})
      - Habit Stats:
      ${habitsSummary}
      
      LATEST WEEKLY REVIEW:
      ${latestReview}
      
      CURRENT SUNDAY PLAN:
      ${latestPlan}

      Please write back using strict, direct, inspiring, and concise entrepreneurial frameworks. 
      Synthesize insights into exact strength and weakness points, an immediately actionable 3-part operational plan, and a powerful personal diagnostic coaching statement.
    `;

    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "High-level diagnostic summary of the current execution matrix."
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 precise operational execution highlights (strengths) from the metrics."
            },
            weaknesses: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 structural inefficiencies (weaknesses) that require correction."
            },
            actionPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 highly direct, actionable, step-by-step tasks the founder must implement immediately."
            },
            coachingMessage: {
              type: Type.STRING,
              description: "A direct, powerful level-up quote and mental frame from an elite performance psychologist."
            }
          },
          required: ["summary", "strengths", "weaknesses", "actionPlan", "coachingMessage"]
        }
      }
    });

    if (response.text) {
      const parsedAdvice = JSON.parse(response.text.trim());
      res.json(parsedAdvice);
    } else {
      throw new Error("Empty response from Gemini AI");
    }

  } catch (err: any) {
    console.error("Error generating coaching analysis: ", err);
    res.status(500).json({
      status: "error",
      message: err.message || "Failed to contact AI Coach"
    });
  }
});

async function startServer() {
  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FounderOS Full-Stack Server boot complete.`);
    console.log(`Port: ${PORT} | Host: 0.0.0.0`);
  });
}

startServer();
