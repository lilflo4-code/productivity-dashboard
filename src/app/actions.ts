"use server";

import { revalidatePath } from "next/cache";
import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { tasks, habits, notes } from "@/db/schema";

const todayISO = () => new Date().toISOString().split("T")[0];

// --- Tasks ---
export async function getTasks() {
  return db.select().from(tasks).orderBy(desc(tasks.createdAt));
}

export async function addTask(formData: FormData) {
  const title = (formData.get("title") as string)?.trim();
  const priority = (formData.get("priority") as string) || "medium";
  const dueDate = (formData.get("dueDate") as string) || null;

  if (!title) return;

  await db.insert(tasks).values({ title, priority, dueDate });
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
export async function getHabits() {
  return db.select().from(habits).orderBy(desc(habits.createdAt));
}

export async function addHabit(formData: FormData) {
  const name = (formData.get("name") as string)?.trim();
  if (!name) return;

  await db.insert(habits).values({ name, streak: 0 });
  revalidatePath("/");
}

export async function checkInHabit(id: number, currentStreak: number, lastCompleted: string | null) {
  const today = todayISO();
  if (lastCompleted === today) return;

  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  const newStreak = lastCompleted === yesterday ? currentStreak + 1 : 1;

  await db
    .update(habits)
    .set({ streak: newStreak, lastCompleted: today })
    .where(eq(habits.id, id));
  revalidatePath("/");
}

export async function deleteHabit(id: number) {
  await db.delete(habits).where(eq(habits.id, id));
  revalidatePath("/");
}

// --- Notes ---
export async function getNotes() {
  return db.select().from(notes).orderBy(desc(notes.updatedAt));
}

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