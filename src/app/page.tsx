import {
  getTasks,
  getHabitsWithLogs,
  getGoals,
  getFinanceItems,
  getLatestReview,
  refreshDashboard,
  addTask,
  toggleTask,
  promoteTask,
  deleteTask,
  addHabit,
  toggleHabitDay,
  deleteHabit,
  addGoal,
  updateGoalProgress,
  deleteGoal,
  addFinanceItem,
  toggleFinancePaid,
  deleteFinanceItem,
  saveWeeklyReview,
} from "./actions";
import { Panel } from "@/components/Panel";
import {
  RefreshCw,
  Calendar,
  Mail,
  HardDrive,
  Check,
  Plus,
  Trash2,
  Star,
  Flame,
  Target,
  ArrowUpRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

function getLast7Days() {
  const days: { label: string; dayNum: string; iso: string; isToday: boolean }[] = [];
  const todayISO = new Date().toISOString().split("T")[0];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const iso = d.toISOString().split("T")[0];
    days.push({
      label: d.toLocaleDateString("en-US", { weekday: "narrow" }),
      dayNum: d.toLocaleDateString("en-US", { day: "numeric" }),
      iso,
      isToday: iso === todayISO,
    });
  }
  return days;
}

const areaBadges: Record<string, string> = {
  career: "bg-indigo-50 text-indigo-700 border-indigo-200/70",
  personal: "bg-slate-100 text-slate-700 border-slate-200",
  health: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  finance: "bg-amber-50 text-amber-700 border-amber-200/70",
};

const priorityDots: Record<string, string> = {
  high: "bg-rose-500",
  medium: "bg-amber-400",
  low: "bg-emerald-400",
};

export default async function DashboardPage() {
  const [tasks, { habits, logs }, goals, financeItems, review] =
    await Promise.all([
      getTasks(),
      getHabitsWithLogs(),
      getGoals(),
      getFinanceItems(),
      getLatestReview(),
    ]);

  const topThree = tasks.filter((t) => t.isTopThree && !t.completed).slice(0, 3);
  const inbox = tasks.filter((t) => t.isInbox && !t.completed);
  const areaTasks = tasks.filter((t) => !t.isInbox);
  const weekDays = getLast7Days();
  const todayISO = new Date().toISOString().split("T")[0];

  // Live metrics
  const openTasksCount = tasks.filter((t) => !t.completed).length;
  const completedTodayCount = tasks.filter((t) => t.completed).length;
  const habitCheckinsToday = logs.filter((l) => l.date === todayISO).length;
  const habitCompletionToday =
    habits.length > 0 ? Math.round((habitCheckinsToday / habits.length) * 100) : 0;
  const avgGoalProgress =
    goals.length > 0
      ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)
      : 0;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Sleek Top Header & Google Workspace Bar */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-slate-400">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Daily Command Center
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://mail.google.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
              <Mail className="h-3.5 w-3.5 text-rose-500" />
              Gmail
              <ArrowUpRight className="h-3 w-3 text-slate-400" />
            </a>
            <a
              href="https://calendar.google.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
              <Calendar className="h-3.5 w-3.5 text-blue-500" />
              Calendar
              <ArrowUpRight className="h-3 w-3 text-slate-400" />
            </a>
            <a
              href="https://drive.google.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
              <HardDrive className="h-3.5 w-3.5 text-emerald-500" />
              Drive
              <ArrowUpRight className="h-3 w-3 text-slate-400" />
            </a>
            <form action={refreshDashboard}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
            </form>
          </div>
        </header>

        {/* Live KPI Summary Row */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <p className="text-xs font-medium text-slate-500">Habits Today</p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight text-slate-900">
                {habitCompletionToday}%
              </span>
              <span className="text-xs text-slate-400">
                {habitCheckinsToday}/{habits.length}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${habitCompletionToday}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <p className="text-xs font-medium text-slate-500">Avg Goal Progress</p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight text-slate-900">
                {avgGoalProgress}%
              </span>
              <span className="text-xs text-slate-400">{goals.length} active</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all"
                style={{ width: `${avgGoalProgress}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <p className="text-xs font-medium text-slate-500">Open Tasks</p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight text-slate-900">
                {openTasksCount}
              </span>
              <span className="text-xs text-slate-400">{topThree.length} top focus</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <p className="text-xs font-medium text-slate-500">Completed</p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight text-emerald-600">
                {completedTodayCount}
              </span>
              <span className="text-xs text-slate-400">total done</span>
            </div>
          </div>
        </div>

        {/* Main 3-Column Bento Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* LEFT & CENTER (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Daily Focus & Quick Capture */}
            <Panel
              title="Today's Focus & Quick Capture"
              subtitle="Keep your top 3 priorities front and center"
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Top 3 Priorities
                  </p>
                  {topThree.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-500">
                      Star up to 3 tasks below or promote from your inbox to lock in today&apos;s focus.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {topThree.map((t) => (
                        <form
                          key={t.id}
                          action={toggleTask.bind(null, t.id, t.completed)}
                          className="flex items-center gap-3 rounded-xl border border-slate-200/70 bg-slate-50/60 px-3 py-2.5 transition hover:border-slate-300"
                        >
                          <button
                            type="submit"
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-transparent transition hover:border-emerald-500 hover:text-emerald-500"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                          <span className="text-sm font-medium text-slate-800 truncate">
                            {t.title}
                          </span>
                        </form>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Quick-Capture Inbox
                  </p>
                  <form action={addTask} className="flex gap-2">
                    <input type="hidden" name="isInbox" value="true" />
                    <input
                      name="title"
                      required
                      placeholder="Capture a thought or task..."
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </form>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {inbox.length === 0 ? (
                      <p className="text-xs text-slate-400 py-1">Inbox zero.</p>
                    ) : (
                      inbox.map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs"
                        >
                          <span className="truncate text-slate-700">{t.title}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            <form action={promoteTask.bind(null, t.id, t.isTopThree)}>
                              <button
                                type="submit"
                                className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900"
                              >
                                Top 3
                              </button>
                            </form>
                            <form action={deleteTask.bind(null, t.id)}>
                              <button
                                type="submit"
                                className="p-0.5 text-slate-400 hover:text-rose-500"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </form>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </Panel>

            {/* Daily Habit Tracker Matrix */}
            <Panel
              title="Daily Habit Matrix"
              subtitle="Click any day to check in — tracks your last 7 days live"
              action={
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                  <Flame className="h-3 w-3" />
                  {habitCompletionToday}% today
                </span>
              }
            >
              <form action={addHabit} className="mb-4 flex gap-2">
                <input
                  name="name"
                  required
                  placeholder="Add a daily habit (e.g., Walk 30m, Read, Hydrate)"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Habit
                </button>
              </form>

              {habits.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400">
                  No habits yet. Add 4–6 core daily habits above to start tracking.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                        <th className="pb-2.5 pr-4">Habit</th>
                        {weekDays.map((d) => (
                          <th key={d.iso} className="pb-2.5 px-1 text-center">
                            <div
                              className={`mx-auto flex flex-col items-center rounded-lg px-1.5 py-0.5 ${
                                d.isToday ? "bg-slate-900 text-white" : ""
                              }`}
                            >
                              <span>{d.label}</span>
                              <span className="text-[10px] opacity-80">{d.dayNum}</span>
                            </div>
                          </th>
                        ))}
                        <th className="pb-2.5 pl-3 text-right">Weekly</th>
                        <th className="pb-2.5 w-6" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {habits.map((h) => {
                        const completedSet = new Set(
                          logs.filter((l) => l.habitId === h.id).map((l) => l.date)
                        );
                        const doneCount = weekDays.filter((d) =>
                          completedSet.has(d.iso)
                        ).length;
                        const pct = Math.round((doneCount / 7) * 100);
                        return (
                          <tr key={h.id} className="group">
                            <td className="py-2.5 pr-4 font-medium text-slate-800">
                              {h.name}
                            </td>
                            {weekDays.map((d) => {
                              const checked = completedSet.has(d.iso);
                              return (
                                <td key={d.iso} className="py-2.5 px-1 text-center">
                                  <form action={toggleHabitDay.bind(null, h.id, d.iso)}>
                                    <button
                                      type="submit"
                                      title={`${h.name} on ${d.iso}`}
                                      className={`mx-auto flex h-7 w-7 items-center justify-center rounded-lg border transition active:scale-90 ${
                                        checked
                                          ? "border-emerald-500 bg-emerald-500 text-white shadow-sm"
                                          : "border-slate-200 bg-slate-50 text-transparent hover:border-emerald-300 hover:bg-emerald-50/40"
                                      }`}
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                    </button>
                                  </form>
                                </td>
                              );
                            })}
                            <td className="py-2.5 pl-3 text-right font-semibold text-slate-700">
                              {pct}%
                            </td>
                            <td className="py-2.5 text-right">
                              <form action={deleteHabit.bind(null, h.id)}>
                                <button
                                  type="submit"
                                  className="text-slate-300 opacity-0 transition group-hover:opacity-100 hover:text-rose-500"
                                  aria-label="Delete habit"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </form>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            {/* Weekly & Project Tasks */}
            <Panel
              title="Tasks by Life Area"
              subtitle="Organize Career, Personal/Home, Health, and Finance"
            >
              <form action={addTask} className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  name="title"
                  required
                  placeholder="Add a task..."
                  className="sm:col-span-5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-400 focus:bg-white focus:outline-none"
                />
                <select
                  name="area"
                  defaultValue="personal"
                  className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs focus:border-slate-400 focus:bg-white focus:outline-none"
                >
                  <option value="career">Career</option>
                  <option value="personal">Home</option>
                  <option value="health">Health</option>
                  <option value="finance">Finance</option>
                </select>
                <select
                  name="priority"
                  defaultValue="medium"
                  className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs focus:border-slate-400 focus:bg-white focus:outline-none"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <input
                  name="dueDate"
                  type="date"
                  className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs focus:border-slate-400 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="sm:col-span-1 inline-flex items-center justify-center rounded-xl bg-slate-900 py-2 text-xs font-medium text-white transition hover:bg-slate-800"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>

              <div className="divide-y divide-slate-100">
                {areaTasks.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">
                    No tasks added yet.
                  </p>
                ) : (
                  areaTasks.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-3 py-2.5 group"
                    >
                      <form
                        action={toggleTask.bind(null, t.id, t.completed)}
                        className="flex items-center gap-3 min-w-0"
                      >
                        <button
                          type="submit"
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                            t.completed
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "border-slate-300 bg-white text-transparent hover:border-emerald-500"
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </button>
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm ${
                              t.completed
                                ? "line-through text-slate-400"
                                : "font-medium text-slate-800"
                            }`}
                          >
                            {t.title}
                          </p>
                          {t.dueDate && (
                            <p className="text-[11px] text-slate-400">Due {t.dueDate}</p>
                          )}
                        </div>
                      </form>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            priorityDots[t.priority] ?? priorityDots.medium
                          }`}
                          title={`${t.priority} priority`}
                        />
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${
                            areaBadges[t.area] ?? areaBadges.personal
                          }`}
                        >
                          {t.area}
                        </span>
                        <form action={promoteTask.bind(null, t.id, t.isTopThree)}>
                          <button
                            type="submit"
                            title="Pin to Top 3"
                            className={`p-1 rounded-md transition ${
                              t.isTopThree
                                ? "text-amber-500"
                                : "text-slate-300 hover:text-amber-400"
                            }`}
                          >
                            <Star
                              className="h-3.5 w-3.5"
                              fill={t.isTopThree ? "currentColor" : "none"}
                            />
                          </button>
                        </form>
                        <form action={deleteTask.bind(null, t.id)}>
                          <button
                            type="submit"
                            className="p-1 text-slate-300 hover:text-rose-500 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Panel>
          </div>

          {/* RIGHT RAIL (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Quarterly Goals & OKRs */}
            <Panel
              title="Goals & OKRs"
              subtitle="Track progress in 5% increments"
              action={<Target className="h-4 w-4 text-indigo-500" />}
            >
              <form action={addGoal} className="mb-4 space-y-2">
                <input
                  name="objective"
                  required
                  placeholder="Goal / Objective"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-400 focus:bg-white focus:outline-none"
                />
                <input
                  name="keyResult"
                  required
                  placeholder="Measurable target (Key Result)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-400 focus:bg-white focus:outline-none"
                />
                <input
                  name="nextStep"
                  placeholder="Next concrete action step"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-400 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 py-2 text-xs font-medium text-white transition hover:bg-slate-800"
                >
                  Add Goal
                </button>
              </form>

              <div className="space-y-3">
                {goals.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-400">
                    No active goals yet.
                  </p>
                ) : (
                  goals.map((g) => (
                    <div
                      key={g.id}
                      className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-3.5 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            {g.objective}
                          </p>
                          <p className="text-[11px] text-slate-500">{g.keyResult}</p>
                        </div>
                        <form action={deleteGoal.bind(null, g.id)}>
                          <button
                            type="submit"
                            className="text-slate-300 hover:text-rose-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      </div>

                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                        <div
                          className="h-full rounded-full bg-indigo-500 transition-all"
                          style={{ width: `${g.progress}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-indigo-700">
                          {g.progress}%
                        </span>
                        <div className="flex items-center gap-1">
                          <form
                            action={updateGoalProgress.bind(
                              null,
                              g.id,
                              g.progress - 10
                            )}
                          >
                            <button
                              type="submit"
                              className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-100"
                            >
                              -10%
                            </button>
                          </form>
                          <form
                            action={updateGoalProgress.bind(
                              null,
                              g.id,
                              g.progress + 5
                            )}
                          >
                            <button
                              type="submit"
                              className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-100"
                            >
                              +5%
                            </button>
                          </form>
                          <form
                            action={updateGoalProgress.bind(
                              null,
                              g.id,
                              g.progress + 10
                            )}
                          >
                            <button
                              type="submit"
                              className="rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700 hover:bg-indigo-100"
                            >
                              +10%
                            </button>
                          </form>
                        </div>
                      </div>

                      {g.nextStep && (
                        <p className="border-t border-slate-200/60 pt-2 text-[11px] text-slate-600">
                          <span className="font-medium text-slate-800">Next: </span>
                          {g.nextStep}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </Panel>

            {/* Finance & Admin Snapshot */}
            <Panel
              title="Finance & Admin"
              subtitle="Monthly budget check-ins, bills & recurring tasks"
            >
              <form action={addFinanceItem} className="mb-3 grid grid-cols-2 gap-2">
                <input
                  name="label"
                  required
                  placeholder="Bill or check-in"
                  className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-400 focus:bg-white focus:outline-none"
                />
                <input
                  name="amount"
                  placeholder="$0.00"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-slate-400 focus:bg-white focus:outline-none"
                />
                <select
                  name="category"
                  defaultValue="bill"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-xs focus:border-slate-400 focus:bg-white focus:outline-none"
                >
                  <option value="budget">Budget</option>
                  <option value="bill">Bill</option>
                  <option value="admin">Admin</option>
                </select>
                <button
                  type="submit"
                  className="col-span-2 rounded-xl bg-slate-900 py-2 text-xs font-medium text-white transition hover:bg-slate-800"
                >
                  Add Item
                </button>
              </form>

              <div className="divide-y divide-slate-100">
                {financeItems.length === 0 ? (
                  <p className="py-3 text-center text-xs text-slate-400">
                    Nothing tracked yet.
                  </p>
                ) : (
                  financeItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 py-2"
                    >
                      <form
                        action={toggleFinancePaid.bind(null, item.id, item.paid)}
                        className="flex items-center gap-2.5 min-w-0"
                      >
                        <button
                          type="submit"
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            item.paid
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "border-slate-300 bg-white text-transparent"
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </button>
                        <span
                          className={`truncate text-xs ${
                            item.paid
                              ? "line-through text-slate-400"
                              : "font-medium text-slate-700"
                          }`}
                        >
                          {item.label}
                        </span>
                      </form>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-medium text-slate-500">
                          {item.amount}
                        </span>
                        <form action={deleteFinanceItem.bind(null, item.id)}>
                          <button
                            type="submit"
                            className="text-slate-300 hover:text-rose-500"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </form>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Panel>

            {/* Weekly Review */}
            <Panel
              title="Sunday Review"
              subtitle="Reset each week with 4 short prompts"
            >
              <form action={saveWeeklyReview} className="space-y-2.5">
                <input type="hidden" name="weekOf" value={todayISO} />
                {[
                  { name: "wins", label: "Wins", val: review?.wins },
                  { name: "bottlenecks", label: "Bottlenecks", val: review?.bottlenecks },
                  { name: "lessons", label: "Lessons Learned", val: review?.lessons },
                  { name: "nextFocus", label: "Next Week Focus", val: review?.nextFocus },
                ].map((field) => (
                  <div key={field.name}>
                    <label className="mb-1 block text-[11px] font-medium text-slate-500">
                      {field.label}
                    </label>
                    <textarea
                      name={field.name}
                      rows={2}
                      defaultValue={field.val ?? ""}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-800 focus:border-slate-400 focus:bg-white focus:outline-none"
                    />
                  </div>
                ))}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-slate-900 py-2 text-xs font-medium text-white transition hover:bg-slate-800"
                >
                  Save Review
                </button>
              </form>
            </Panel>
          </div>
        </div>
      </div>
    </main>
  );
}