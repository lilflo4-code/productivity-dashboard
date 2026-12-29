import { getTasks, getHabits, getNotes } from "./actions";
import { TaskSection } from "@/components/TaskSection";
import { HabitSection } from "@/components/HabitSection";
import { NoteSection } from "@/components/NoteSection";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [tasks, habits, notes] = await Promise.all([
    getTasks(),
    getHabits(),
    getNotes(),
  ]);

  const completedTasks = tasks.filter((t) => t.completed).length;
  const openTasks = tasks.length - completedTasks;
  const longestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);

  return (
    <main className="min-h-screen bg-zinc-100/70 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              Personal Productivity Dashboard
            </h1>
            <p className="text-sm text-zinc-500">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        </header>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-zinc-500">Open Tasks</p>
            <p className="mt-1 text-2xl font-bold text-zinc-900">{openTasks}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-zinc-500">Completed Tasks</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600">{completedTasks}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-zinc-500">Best Habit Streak</p>
            <p className="mt-1 text-2xl font-bold text-orange-600">{longestStreak} days</p>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <TaskSection tasks={tasks} />
            <NoteSection notes={notes} />
          </div>
          <div>
            <HabitSection habits={habits} />
          </div>
        </div>
      </div>
    </main>
  );
}