import {
  pgTable,
  serial,
  text,
  boolean,
  integer,
  timestamp,
  date,
} from "drizzle-orm/pg-core";

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  completed: boolean("completed").default(false).notNull(),
  priority: text("priority").default("medium").notNull(),
  area: text("area").default("personal").notNull(), // "exercise" | "grocery" | "budget" | "home" | "career" | "personal"
  isTopThree: boolean("is_top_three").default(false).notNull(),
  isInbox: boolean("is_inbox").default(false).notNull(),
  dueDate: date("due_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const habits = pgTable("habits", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  timeOfDay: text("time_of_day").default("morning").notNull(), // "morning" | "daytime" | "evening"
  color: text("color").default("sage").notNull(), // "sage" | "sky" | "butter" | "peach" | "blush" | "lavender"
  streak: integer("streak").default(0).notNull(),
  lastCompleted: date("last_completed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const habitLogs = pgTable("habit_logs", {
  id: serial("id").primaryKey(),
  habitId: integer("habit_id")
    .notNull()
    .references(() => habits.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
});

export const dailyCheckins = pgTable("daily_checkins", {
  id: serial("id").primaryKey(),
  date: date("date").notNull().unique(),
  waterGlasses: integer("water_glasses").default(0).notNull(),
  mood: text("mood").default("").notNull(), // "rough" | "low" | "okay" | "good" | "great"
});

export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  quarter: text("quarter").default("Q1 2027").notNull(),
  objective: text("objective").notNull(),
  keyResult: text("key_result").notNull(),
  area: text("area").default("life").notNull(), // "budget" | "exercise" | "home" | "career" | "life"
  progress: integer("progress").default(0).notNull(),
  nextStep: text("next_step").default("").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const goalSteps = pgTable("goal_steps", {
  id: serial("id").primaryKey(),
  goalId: integer("goal_id")
    .notNull()
    .references(() => goals.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  done: boolean("done").default(false).notNull(),
});

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author").default("").notNull(),
  status: text("status").default("reading").notNull(), // "reading" | "want" | "finished"
  currentPage: integer("current_page").default(0).notNull(),
  totalPages: integer("total_pages").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const financeItems = pgTable("finance_items", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  category: text("category").default("bill").notNull(),
  amount: text("amount").default("").notNull(),
  dueDay: integer("due_day"),
  paid: boolean("paid").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const weeklyReviews = pgTable("weekly_reviews", {
  id: serial("id").primaryKey(),
  weekOf: date("week_of").notNull(),
  wins: text("wins").default("").notNull(),
  bottlenecks: text("bottlenecks").default("").notNull(),
  lessons: text("lessons").default("").notNull(),
  nextFocus: text("next_focus").default("").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});