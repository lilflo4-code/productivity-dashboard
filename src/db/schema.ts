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
  priority: text("priority").default("medium").notNull(), // "low" | "medium" | "high"
  area: text("area").default("personal").notNull(), // "career" | "personal" | "health" | "finance"
  isTopThree: boolean("is_top_three").default(false).notNull(),
  isInbox: boolean("is_inbox").default(false).notNull(),
  dueDate: date("due_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const habits = pgTable("habits", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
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

export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  quarter: text("quarter").default("Q1 2027").notNull(),
  objective: text("objective").notNull(),
  keyResult: text("key_result").notNull(),
  progress: integer("progress").default(0).notNull(), // 0 - 100
  nextStep: text("next_step").default("").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const financeItems = pgTable("finance_items", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  category: text("category").default("bill").notNull(), // "budget" | "bill" | "admin"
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