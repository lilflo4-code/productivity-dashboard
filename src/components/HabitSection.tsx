"use client";

import { useRef } from "react";
import { Flame, Plus, Trash2, Check } from "lucide-react";
import { addHabit, checkInHabit, deleteHabit } from "@/app/actions";

type Habit = {
  id: number;
  name: string;
  streak: number;
  lastCompleted: string | null;
};

export function HabitSection({ habits }: { habits: Habit[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const today = new Date().toISOString().split("T")[0];

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-zinc-900">Daily Habits</h2>

      <form
        ref={formRef}
        action={async (formData) => {
          await addHabit(formData);
          formRef.current?.reset();
        }}
        className="mb-4 flex gap-2"
      >
        <input
          name="name"
          required
          placeholder="New habit (e.g., Read 20 min)"
          className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </form>

      <ul className="space-y-2">
        {habits.length === 0 && (
          <p className="py-6 text-center text-sm text-zinc-400">No habits tracked yet.</p>
        )}
        {habits.map((habit) => {
          const doneToday = habit.lastCompleted === today;
          return (
            <li
              key={habit.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-zinc-100 bg-zinc-50/60 px-3 py-2.5"
            >
              <div>
                <p className="text-sm font-medium text-zinc-900">{habit.name}</p>
                <p className="inline-flex items-center gap-1 text-xs text-orange-600 font-medium">
                  <Flame className="h-3.5 w-3.5" /> {habit.streak} day streak
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={doneToday}
                  onClick={() => checkInHabit(habit.id, habit.streak, habit.lastCompleted)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                    doneToday
                      ? "bg-emerald-100 text-emerald-700 cursor-default"
                      : "bg-zinc-900 text-white hover:bg-zinc-800"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" /> {doneToday ? "Done" : "Check in"}
                </button>
                <button
                  onClick={() => deleteHabit(habit.id)}
                  className="text-zinc-400 hover:text-red-600"
                  aria-label="Delete habit"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}