"use server";

import { revalidatePath } from "next/cache";
import { eq, desc, and } from "drizzle-orm";
import { db } from "@/db";
import {
  tasks,
  habits,
  habitLogs,
  goals,
  financeItems,
  weeklyReviews,
} from "@/db/schema";

export async function refreshDashboard() {
  revalidatePath("/");
}

// --- Tasks, Top 3 & Inbox ---
export async function getTasks() {
  return db.select().from(tasks).orderBy(desc(tasks.createdAt));
}

export async function addTask(formData: FormData) {
  const title = (formData.get("title") as string)?.trim();
  const priority = (formData.get("priority") as string) || "medium";
  const area = (formData.get("area") as string) || "personal";
  const dueDate = (formData.get("dueDate") as string) || null;
  const isTopThree = formData.get("isTopThree") === "true";
  const isInbox = formData.get("isInbox") === "true";

  if (!title) return;
  await db.insert(tasks).values({ title, priority, area, dueDate, isTopThree, isInbox });
  revalidatePath("/");
}

export async function toggleTask(id: number, completed: boolean) {
  await db.update(tasks).set({ completed: !completed }).where(eq(tasks.id, id));
  revalidatePath("/");
}

export async function promoteTask(id: number, isTopThree: boolean) {
  await db
    .update(tasks)
    .set({ isTopThree: !isTopThree, isInbox: false })
    .where(eq(tasks.id, id));
  revalidatePath("/");
}

export async function deleteTask(id: number) {
  await db.delete(tasks).where(eq(tasks.id, id));
  revalidatePath("/");
}

// --- Habits & 7-Day Matrix ---
export async function getHabitsWithLogs() {
  const [allHabits, allLogs] = await Promise.all([
    db.select().from(habits).orderBy(desc(habits.createdAt)),
    db.select().from(habitLogs),
  ]);
  return { habits: allHabits, logs: allLogs };
}

export async function addHabit(formData: FormData) {
  const name = (formData.get("name") as string)?.trim();
  if (!name) return;
  await db.insert(habits).values({ name, streak: 0 });
  revalidatePath("/");
}

export async function toggleHabitDay(habitId: number, dateStr: string) {
  const existing = await db
    .select()
    .from(habitLogs)
    .where(and(eq(habitLogs.habitId, habitId), eq(habitLogs.date, dateStr)));

  if (existing.length > 0) {
    await db.delete(habitLogs).where(eq(habitLogs.id, existing[0].id));
  } else {
    await db.insert(habitLogs).values({ habitId, date: dateStr });
  }
  revalidatePath("/");
}

export async function deleteHabit(id: number) {
  await db.delete(habits).where(eq(habits.id, id));
  revalidatePath("/");
}

// --- Quarterly OKRs / Goals ---
export async function getGoals() {
  return db.select().from(goals).orderBy(desc(goals.createdAt));
}

export async function addGoal(formData: FormData) {
  const quarter = (formData.get("quarter") as string)?.trim() || "Q1 2027";
  const objective = (formData.get("objective") as string)?.trim();
  const keyResult = (formData.get("keyResult") as string)?.trim();
  const nextStep = (formData.get("nextStep") as string)?.trim() || "";
  if (!objective || !keyResult) return;

  await db.insert(goals).values({ quarter, objective, keyResult, progress: 0, nextStep });
  revalidatePath("/");
}

export async function updateGoalProgress(id: number, progress: number) {
  const clamped = Math.max(0, Math.min(100, progress));
  await db.update(goals).set({ progress: clamped }).where(eq(goals.id, id));
  revalidatePath("/");
}

export async function deleteGoal(id: number) {
  await db.delete(goals).where(eq(goals.id, id));
  revalidatePath("/");
}

// --- Finance & Admin ---
export async function getFinanceItems() {
  return db.select().from(financeItems).orderBy(desc(financeItems.createdAt));
}

export async function addFinanceItem(formData: FormData) {
  const label = (formData.get("label") as string)?.trim();
  const category = (formData.get("category") as string) || "bill";
  const amount = (formData.get("amount") as string)?.trim() || "";
  const dueDayRaw = formData.get("dueDay") as string;
  const dueDay = dueDayRaw ? parseInt(dueDayRaw, 10) : null;
  if (!label) return;

  await db.insert(financeItems).values({ label, category, amount, dueDay });
  revalidatePath("/");
}

export async function toggleFinancePaid(id: number, paid: boolean) {
  await db.update(financeItems).set({ paid: !paid }).where(eq(financeItems.id, id));
  revalidatePath("/");
}

export async function deleteFinanceItem(id: number) {
  await db.delete(financeItems).where(eq(financeItems.id, id));
  revalidatePath("/");
}

// --- Weekly Review ---
export async function getLatestReview() {
  const rows = await db
    .select()
    .from(weeklyReviews)
    .orderBy(desc(weeklyReviews.weekOf))
    .limit(1);
  return rows[0] ?? null;
}

export async function saveWeeklyReview(formData: FormData) {
  const weekOf =
    (formData.get("weekOf") as string) || new Date().toISOString().split("T")[0];
  const wins = (formData.get("wins") as string) || "";
  const bottlenecks = (formData.get("bottlenecks") as string) || "";
  const lessons = (formData.get("lessons") as string) || "";
  const nextFocus = (formData.get("nextFocus") as string) || "";

  const existing = await db
    .select()
    .from(weeklyReviews)
    .where(eq(weeklyReviews.weekOf, weekOf));

  if (existing.length > 0) {
    await db
      .update(weeklyReviews)
      .set({ wins, bottlenecks, lessons, nextFocus, updatedAt: new Date() })
      .where(eq(weeklyReviews.id, existing[0].id));
  } else {
    await db
      .insert(weeklyReviews)
      .values({ weekOf, wins, bottlenecks, lessons, nextFocus });
  }
  revalidatePath("/");
}