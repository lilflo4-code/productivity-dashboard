"use server";

import { revalidatePath } from "next/cache";
import { eq, desc, and } from "drizzle-orm";
import { db } from "@/db";
import {
  tasks,
  habits,
  habitLogs,
  dailyCheckins,
  goals,
  goalSteps,
  books,
  financeItems,
  weeklyReviews,
  notes,
} from "@/db/schema";

const todayISO = () => new Date().toISOString().split("T")[0];

export async function getDashboardData() {
  const today = todayISO();
  const [
    allTasks,
    allHabits,
    allLogs,
    checkinRows,
    allGoals,
    allGoalSteps,
    allBooks,
    allFinance,
    reviewRows,
    allNotes,
  ] = await Promise.all([
    db.select().from(tasks).orderBy(desc(tasks.createdAt)),
    db.select().from(habits).orderBy(desc(habits.createdAt)),
    db.select().from(habitLogs),
    db.select().from(dailyCheckins).where(eq(dailyCheckins.date, today)),
    db.select().from(goals).orderBy(desc(goals.createdAt)),
    db.select().from(goalSteps),
    db.select().from(books).orderBy(desc(books.createdAt)),
    db.select().from(financeItems).orderBy(desc(financeItems.createdAt)),
    db.select().from(weeklyReviews).orderBy(desc(weeklyReviews.weekOf)).limit(1),
    db.select().from(notes).orderBy(desc(notes.updatedAt)),
  ]);

  return {
    tasks: allTasks,
    habits: allHabits,
    habitLogs: allLogs,
    checkin: checkinRows[0] ?? { date: today, waterGlasses: 0, mood: "" },
    goals: allGoals,
    goalSteps: allGoalSteps,
    books: allBooks,
    financeItems: allFinance,
    review: reviewRows[0] ?? null,
    notes: allNotes,
  };
}

// --- Tasks, Groceries, Exercise ---
export async function addTask(formData: FormData) {
  const title = (formData.get("title") as string)?.trim();
  const area = (formData.get("area") as string) || "personal";
  const dueDate = (formData.get("dueDate") as string) || null;
  if (!title) return;
  await db.insert(tasks).values({ title, area, dueDate });
  revalidatePath("/");
}

export async function toggleTask(id: number, completed: boolean) {
  await db.update(tasks).set({ completed: !completed }).where(eq(tasks.id, id));
  revalidatePath("/");
}

export async function deleteTask(id: number) {
  await db.delete(tasks).where(eq(tasks.id, id));
  revalidatePath("/");
}

// --- Habits ---
export async function addHabit(formData: FormData) {
  const name = (formData.get("name") as string)?.trim();
  const timeOfDay = (formData.get("timeOfDay") as string) || "morning";
  const color = (formData.get("color") as string) || "sage";
  if (!name) return;
  await db.insert(habits).values({ name, timeOfDay, color, streak: 0 });
  revalidatePath("/");
}

export async function toggleHabitDate(habitId: number, dateStr: string) {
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

// --- Water & Mood ---
export async function updateWater(delta: number) {
  const today = todayISO();
  const existing = await db
    .select()
    .from(dailyCheckins)
    .where(eq(dailyCheckins.date, today));

  if (existing.length === 0) {
    await db
      .insert(dailyCheckins)
      .values({ date: today, waterGlasses: Math.max(0, delta), mood: "" });
  } else {
    const next = Math.max(0, Math.min(16, existing[0].waterGlasses + delta));
    await db
      .update(dailyCheckins)
      .set({ waterGlasses: next })
      .where(eq(dailyCheckins.id, existing[0].id));
  }
  revalidatePath("/");
}

export async function setMood(mood: string) {
  const today = todayISO();
  const existing = await db
    .select()
    .from(dailyCheckins)
    .where(eq(dailyCheckins.date, today));

  if (existing.length === 0) {
    await db.insert(dailyCheckins).values({ date: today, waterGlasses: 0, mood });
  } else {
    await db
      .update(dailyCheckins)
      .set({ mood })
      .where(eq(dailyCheckins.id, existing[0].id));
  }
  revalidatePath("/");
}

// --- Goals & Action Steps ---
export async function addGoal(formData: FormData) {
  const objective = (formData.get("objective") as string)?.trim();
  const area = (formData.get("area") as string) || "life";
  const keyResult = (formData.get("keyResult") as string)?.trim() || "";
  if (!objective) return;
  await db.insert(goals).values({ objective, area, keyResult, progress: 0 });
  revalidatePath("/");
}

export async function addGoalStep(goalId: number, title: string) {
  if (!title.trim()) return;
  await db.insert(goalSteps).values({ goalId, title: title.trim(), done: false });
  revalidatePath("/");
}

export async function toggleGoalStep(stepId: number, done: boolean) {
  await db.update(goalSteps).set({ done: !done }).where(eq(goalSteps.id, stepId));
  revalidatePath("/");
}

export async function deleteGoalStep(stepId: number) {
  await db.delete(goalSteps).where(eq(goalSteps.id, stepId));
  revalidatePath("/");
}

export async function deleteGoal(id: number) {
  await db.delete(goals).where(eq(goals.id, id));
  revalidatePath("/");
}

// --- Books ---
export async function addBook(formData: FormData) {
  const title = (formData.get("title") as string)?.trim();
  const author = (formData.get("author") as string)?.trim() || "";
  const status = (formData.get("status") as string) || "want";
  const totalPages =
    parseInt((formData.get("totalPages") as string) || "0", 10) || 0;
  if (!title) return;

  await db.insert(books).values({
    title,
    author,
    status,
    currentPage: 0,
    totalPages,
  });
  revalidatePath("/");
}

export async function updateBookProgress(
  id: number,
  currentPage: number,
  totalPages: number
) {
  const clamped = Math.max(
    0,
    totalPages > 0 ? Math.min(totalPages, currentPage) : currentPage
  );
  const status =
    totalPages > 0 && clamped >= totalPages ? "finished" : "reading";

  await db
    .update(books)
    .set({ currentPage: clamped, status })
    .where(eq(books.id, id));
  revalidatePath("/");
}

export async function setBookStatus(id: number, status: string) {
  await db.update(books).set({ status }).where(eq(books.id, id));
  revalidatePath("/");
}

export async function deleteBook(id: number) {
  await db.delete(books).where(eq(books.id, id));
  revalidatePath("/");
}

// --- Ideas / Notes ---
export async function addNote(formData: FormData) {
  const title = (formData.get("title") as string)?.trim();
  const content = (formData.get("content") as string)?.trim();
  if (!title || !content) return;
  await db.insert(notes).values({ title, content });
  revalidatePath("/");
}

export async function deleteNote(id: number) {
  await db.delete(notes).where(eq(notes.id, id));
  revalidatePath("/");
}

// --- Weekly Review ---
export async function saveWeeklyReview(formData: FormData) {
  const weekOf = (formData.get("weekOf") as string) || todayISO();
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