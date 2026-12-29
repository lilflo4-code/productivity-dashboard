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
  addGoal,
  updateGoalProgress,
  addFinanceItem,
  toggleFinancePaid,
  saveWeeklyReview,
} from "./actions";
import { RetroWindow } from "@/components/RetroWindow";

export const dynamic = "force-dynamic";

function getLast7Days() {
  const days: { label: string; iso: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    days.push({
      label: d.toLocaleDateString("en-US", { weekday: "narrow" }),
      iso: d.toISOString().split("T")[0],
    });
  }
  return days;
}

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

  return (
    <main className="min-h-screen bg-[#008080] p-3 font-sans text-black">
      <div className="mx-auto max-w-[1440px] space-y-3">
        {/* Global System Taskbar */}
        <header className="flex flex-wrap items-center justify-between gap-2 bg-[#D4D0C8] px-3 py-1.5 border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] shadow-[2px_2px_0_#000000]">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold bg-[#000080] text-white px-2 py-0.5">
              PERSONAL_OS v2.0
            </span>
            <span className="font-mono text-[11px] font-semibold">
              {new Date().toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <span className="hidden sm:inline font-mono text-[10px] text-[#006400]">
              ● NEON_DB: ONLINE
            </span>
            <span className="hidden sm:inline font-mono text-[10px] text-[#804000]">
              ● GCAL/GMAIL: READY
            </span>
          </div>
          <form action={refreshDashboard}>
            <button
              type="submit"
              className="bg-[#D4D0C8] hover:bg-[#E4E0D8] active:border-t-[#404040] active:border-l-[#404040] active:border-r-white active:border-b-white px-2.5 py-0.5 font-mono text-[11px] font-bold border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040]"
            >
              ↻ Refresh All
            </button>
          </form>
        </header>

        {/* 3-Column Compact Desktop Grid */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 items-start">
          {/* LEFT RAIL (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <RetroWindow title="01. TODAY_SCHEDULE.exe" badge="GCAL">
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2 space-y-1.5 font-mono text-[11px]">
                <p className="text-[#555] italic">
                  Connect Google Calendar API keys in .env to stream live events.
                </p>
                <div className="border-t border-[#D4D0C8] pt-1.5 space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold">09:00</span>
                    <span>Morning Focus Block</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold">13:30</span>
                    <span>Admin & Inbox Sweep</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold">18:00</span>
                    <span>Evening Routine</span>
                  </div>
                </div>
              </div>
            </RetroWindow>

            <RetroWindow title="INBOX_ALERT.eml" badge="GMAIL">
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2 font-mono text-[11px] space-y-1">
                <p className="font-bold text-[#000080]">Priority Messages</p>
                <p className="text-[#555]">
                  No unread urgent threads synced. Hit Refresh All after linking Gmail OAuth.
                </p>
              </div>
            </RetroWindow>

            <RetroWindow title="05. FINANCE_ADMIN.sys" badge="MONTHLY">
              <form action={addFinanceItem} className="mb-2 grid grid-cols-2 gap-1">
                <input
                  name="label"
                  required
                  placeholder="Bill / admin item"
                  className="col-span-2 bg-white px-1.5 py-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                />
                <input
                  name="amount"
                  placeholder="$0.00"
                  className="bg-white px-1.5 py-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                />
                <select
                  name="category"
                  defaultValue="bill"
                  className="bg-white px-1 py-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                >
                  <option value="budget">Budget</option>
                  <option value="bill">Bill</option>
                  <option value="admin">Admin</option>
                </select>
                <button
                  type="submit"
                  className="col-span-2 bg-[#D4D0C8] py-0.5 font-mono text-[11px] font-bold border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040]"
                >
                  + Add Item
                </button>
              </form>
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-1.5 space-y-1 max-h-48 overflow-y-auto">
                {financeItems.length === 0 && (
                  <p className="text-[10px] text-[#777] text-center py-2">
                    No items yet (add YNAB check-in, bills, etc.)
                  </p>
                )}
                {financeItems.map((item) => (
                  <form
                    key={item.id}
                    action={toggleFinancePaid.bind(null, item.id, item.paid)}
                    className="flex items-center justify-between gap-1 text-[11px] border-b border-[#EFEFEF] pb-1"
                  >
                    <button type="submit" className="text-left flex items-center gap-1.5 truncate">
                      <span className="font-mono">{item.paid ? "[x]" : "[ ]"}</span>
                      <span className={item.paid ? "line-through text-[#777]" : ""}>
                        {item.label}
                      </span>
                    </button>
                    <span className="font-mono text-[10px] text-[#444] shrink-0">
                      {item.amount}
                    </span>
                  </form>
                ))}
              </div>
            </RetroWindow>
          </div>

          {/* CENTER WORKSPACE (6 cols) */}
          <div className="lg:col-span-6 space-y-3">
            <RetroWindow title="01. DAILY_COMMAND.exe" badge="TOP 3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {/* Top 3 Priorities */}
                <div>
                  <p className="font-mono text-[10px] font-bold mb-1 uppercase">
                    Today&apos;s Top 3 Priorities
                  </p>
                  <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2 space-y-1.5 min-h-[96px]">
                    {topThree.length === 0 && (
                      <p className="text-[10px] text-[#777]">
                        Star/promote up to 3 tasks below or add one here.
                      </p>
                    )}
                    {topThree.map((t) => (
                      <form
                        key={t.id}
                        action={toggleTask.bind(null, t.id, t.completed)}
                        className="flex items-center gap-2 text-[11px]"
                      >
                        <button type="submit" className="font-mono font-bold text-[#000080]">
                          [ ]
                        </button>
                        <span className="font-semibold truncate">{t.title}</span>
                      </form>
                    ))}
                  </div>
                </div>

                {/* Quick Capture Inbox */}
                <div>
                  <p className="font-mono text-[10px] font-bold mb-1 uppercase">
                    Quick-Capture Inbox
                  </p>
                  <form action={addTask} className="flex gap-1 mb-1.5">
                    <input type="hidden" name="isInbox" value="true" />
                    <input
                      name="title"
                      required
                      placeholder="Dump random thought/task..."
                      className="flex-1 bg-white px-1.5 py-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                    />
                    <button
                      type="submit"
                      className="bg-[#D4D0C8] px-2 font-mono text-[11px] font-bold border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040]"
                    >
                      Save
                    </button>
                  </form>
                  <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-1.5 space-y-1 max-h-24 overflow-y-auto">
                    {inbox.length === 0 && (
                      <p className="text-[10px] text-[#777]">Inbox zero.</p>
                    )}
                    {inbox.map((t) => (
                      <div key={t.id} className="flex items-center justify-between gap-1 text-[11px]">
                        <span className="truncate">• {t.title}</span>
                        <form action={promoteTask.bind(null, t.id, t.isTopThree)}>
                          <button
                            type="submit"
                            className="font-mono text-[9px] bg-[#D4D0C8] px-1 border border-[#404040]"
                          >
                            → Top3
                          </button>
                        </form>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </RetroWindow>

            <RetroWindow title="02. TASKS_BY_AREA.exe" badge="WEEKLY">
              <form action={addTask} className="mb-2 grid grid-cols-1 sm:grid-cols-12 gap-1">
                <input
                  name="title"
                  required
                  placeholder="New task..."
                  className="sm:col-span-5 bg-white px-1.5 py-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                />
                <select
                  name="area"
                  defaultValue="personal"
                  className="sm:col-span-2 bg-white px-1 py-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                >
                  <option value="career">Career</option>
                  <option value="personal">Home/Pers</option>
                  <option value="health">Health</option>
                  <option value="finance">Finance</option>
                </select>
                <select
                  name="priority"
                  defaultValue="medium"
                  className="sm:col-span-2 bg-white px-1 py-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                >
                  <option value="high">P1 High</option>
                  <option value="medium">P2 Med</option>
                  <option value="low">P3 Low</option>
                </select>
                <input
                  name="dueDate"
                  type="date"
                  className="sm:col-span-2 bg-white px-1 py-1 text-[10px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                />
                <button
                  type="submit"
                  className="sm:col-span-1 bg-[#D4D0C8] font-mono text-[11px] font-bold border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040]"
                >
                  +
                </button>
              </form>

              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white max-h-60 overflow-y-auto divide-y divide-[#EFEFEF]">
                {areaTasks.length === 0 && (
                  <p className="text-[11px] text-[#777] text-center py-4">No tasks yet.</p>
                )}
                {areaTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 px-2 py-1.5 text-[11px]"
                  >
                    <form
                      action={toggleTask.bind(null, t.id, t.completed)}
                      className="flex items-center gap-2 min-w-0"
                    >
                      <button type="submit" className="font-mono shrink-0">
                        {t.completed ? "[x]" : "[ ]"}
                      </button>
                      <span
                        className={`truncate ${
                          t.completed ? "line-through text-[#888]" : "font-medium"
                        }`}
                      >
                        {t.title}
                      </span>
                    </form>
                    <div className="flex items-center gap-1.5 shrink-0 font-mono text-[9px]">
                      <span className="bg-[#EFEFEF] px-1 border border-[#CCC] uppercase">
                        {t.area}
                      </span>
                      <span
                        className={`px-1 border ${
                          t.priority === "high"
                            ? "bg-red-100 border-red-400 text-red-800"
                            : t.priority === "low"
                            ? "bg-green-100 border-green-400 text-green-800"
                            : "bg-amber-100 border-amber-400 text-amber-800"
                        }`}
                      >
                        {t.priority}
                      </span>
                      <form action={promoteTask.bind(null, t.id, t.isTopThree)}>
                        <button
                          type="submit"
                          title="Toggle Top 3"
                          className={`px-1 border ${
                            t.isTopThree
                              ? "bg-[#000080] text-white border-[#000080]"
                              : "bg-[#D4D0C8] border-[#404040]"
                          }`}
                        >
                          ★
                        </button>
                      </form>
                      <form action={deleteTask.bind(null, t.id)}>
                        <button type="submit" className="text-red-700 px-0.5">
                          ×
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            </RetroWindow>

            <RetroWindow title="06. SUNDAY_REVIEW.txt" badge="RESET">
              <form action={saveWeeklyReview} className="space-y-1.5">
                <input type="hidden" name="weekOf" value={todayISO} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <div>
                    <label className="font-mono text-[10px] font-bold">1. Wins</label>
                    <textarea
                      name="wins"
                      rows={2}
                      defaultValue={review?.wins ?? ""}
                      className="w-full bg-white p-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] font-bold">2. Bottlenecks</label>
                    <textarea
                      name="bottlenecks"
                      rows={2}
                      defaultValue={review?.bottlenecks ?? ""}
                      className="w-full bg-white p-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] font-bold">3. Lessons Learned</label>
                    <textarea
                      name="lessons"
                      rows={2}
                      defaultValue={review?.lessons ?? ""}
                      className="w-full bg-white p-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] font-bold">4. Next Week Focus</label>
                    <textarea
                      name="nextFocus"
                      rows={2}
                      defaultValue={review?.nextFocus ?? ""}
                      className="w-full bg-white p-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="bg-[#D4D0C8] px-3 py-0.5 font-mono text-[11px] font-bold border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040]"
                >
                  Save Sunday Review
                </button>
              </form>
            </RetroWindow>
          </div>

          {/* RIGHT RAIL (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <RetroWindow title="03. HABITS.dll" badge="7-DAY">
              <form action={addHabit} className="flex gap-1 mb-2">
                <input
                  name="name"
                  required
                  placeholder="Habit (e.g. Movement)"
                  className="flex-1 bg-white px-1.5 py-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                />
                <button
                  type="submit"
                  className="bg-[#D4D0C8] px-2 font-mono text-[11px] font-bold border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040]"
                >
                  +
                </button>
              </form>
              <div className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-1.5">
                {habits.length === 0 ? (
                  <p className="text-[10px] text-[#777] text-center py-3">
                    Add 4–6 core habits.
                  </p>
                ) : (
                  <table className="w-full font-mono text-[10px]">
                    <thead>
                      <tr className="border-b border-[#CCC]">
                        <th className="text-left py-1">Habit</th>
                        {weekDays.map((d) => (
                          <th key={d.iso} className="text-center px-0.5">
                            {d.label}
                          </th>
                        ))}
                        <th className="text-right pl-1">%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {habits.map((h) => {
                        const completedSet = new Set(
                          logs.filter((l) => l.habitId === h.id).map((l) => l.date)
                        );
                        const doneCount = weekDays.filter((d) => completedSet.has(d.iso)).length;
                        const pct = Math.round((doneCount / 7) * 100);
                        return (
                          <tr key={h.id} className="border-b border-[#F2F2F2]">
                            <td className="py-1 pr-1 truncate max-w-[70px]" title={h.name}>
                              {h.name}
                            </td>
                            {weekDays.map((d) => {
                              const checked = completedSet.has(d.iso);
                              return (
                                <td key={d.iso} className="text-center">
                                  <form action={toggleHabitDay.bind(null, h.id, d.iso)}>
                                    <button
                                      type="submit"
                                      className={`w-3.5 h-3.5 text-[9px] leading-none border ${
                                        checked
                                          ? "bg-[#000080] text-white border-[#000080]"
                                          : "bg-[#EFEFEF] border-[#999]"
                                      }`}
                                    >
                                      {checked ? "✓" : ""}
                                    </button>
                                  </form>
                                </td>
                              );
                            })}
                            <td className="text-right pl-1 font-bold">{pct}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </RetroWindow>

            <RetroWindow title="04. Q_OKRS.sys" badge="Q1 2027">
              <form action={addGoal} className="space-y-1 mb-2">
                <input
                  name="objective"
                  required
                  placeholder="Objective (e.g. Home Remodel)"
                  className="w-full bg-white px-1.5 py-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                />
                <input
                  name="keyResult"
                  required
                  placeholder="Key Result / Target"
                  className="w-full bg-white px-1.5 py-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                />
                <input
                  name="nextStep"
                  placeholder="Next action step"
                  className="w-full bg-white px-1.5 py-1 text-[11px] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
                />
                <button
                  type="submit"
                  className="w-full bg-[#D4D0C8] py-0.5 font-mono text-[11px] font-bold border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040]"
                >
                  + Add Goal
                </button>
              </form>
              <div className="space-y-2">
                {goals.map((g) => (
                  <div
                    key={g.id}
                    className="bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-2 space-y-1"
                  >
                    <p className="font-mono text-[10px] font-bold text-[#000080]">
                      {g.objective}
                    </p>
                    <p className="text-[11px]">{g.keyResult}</p>
                    <div className="w-full bg-[#D4D0C8] h-3 border border-[#808080]">
                      <div
                        className="bg-[#000080] h-full"
                        style={{ width: `${g.progress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between font-mono text-[9px]">
                      <span>{g.progress}%</span>
                      <div className="flex gap-1">
                        <form action={updateGoalProgress.bind(null, g.id, g.progress - 10)}>
                          <button type="submit" className="bg-[#D4D0C8] px-1 border border-[#404040]">
                            -10%
                          </button>
                        </form>
                        <form action={updateGoalProgress.bind(null, g.id, g.progress + 10)}>
                          <button type="submit" className="bg-[#D4D0C8] px-1 border border-[#404040]">
                            +10%
                          </button>
                        </form>
                      </div>
                    </div>
                    {g.nextStep && (
                      <p className="text-[10px] text-[#444] border-t border-[#EFEFEF] pt-1">
                        Next: {g.nextStep}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </RetroWindow>
          </div>
        </div>
      </div>
    </main>
  );
}