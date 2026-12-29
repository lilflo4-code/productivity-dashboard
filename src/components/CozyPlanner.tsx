/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import {
  Sun,
  Sprout,
  Calendar,
  Target,
  BookOpen,
  Flame,
  NotebookPen,
  Plus,
  Minus,
  Check,
  Trash2,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";
import {
  addTask,
  toggleTask,
  deleteTask,
  addHabit,
  toggleHabitDate,
  deleteHabit,
  updateWater,
  setMood,
  addGoal,
  addGoalStep,
  toggleGoalStep,
  deleteGoalStep,
  deleteGoal,
  addBook,
  updateBookProgress,
  setBookStatus,
  deleteBook,
  addNote,
  deleteNote,
  saveWeeklyReview,
} from "@/app/actions";

type Tab = "today" | "habits" | "week" | "goals" | "books" | "focus" | "reflect";

const habitTileColors: Record<string, string> = {
  sage: "bg-[#DCE5DC] text-[#2F4031]",
  sky: "bg-[#D9E5EC] text-[#2D404D]",
  butter: "bg-[#F5EBD1] text-[#4E4223]",
  peach: "bg-[#F4DFD3] text-[#55382B]",
  blush: "bg-[#F2DCE0] text-[#543239]",
  lavender: "bg-[#E2DFEC] text-[#3B3651]",
};

const potColors = ["#C86D51", "#7C9A82", "#8AA8BC", "#D4B46A", "#B58D9B", "#8D86A8"];

const moods = [
  { id: "rough", label: "Rough", emoji: "😣" },
  { id: "low", label: "Low", emoji: "😕" },
  { id: "okay", label: "Okay", emoji: "😐" },
  { id: "good", label: "Good", emoji: "🙂" },
  { id: "great", label: "Great", emoji: "😄" },
];

function getLastNDays(n: number) {
  const days: { label: string; dayNum: string; iso: string; isToday: boolean }[] = [];
  const todayISO = new Date().toISOString().split("T")[0];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const iso = d.toISOString().split("T")[0];
    days.push({
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      dayNum: d.toLocaleDateString("en-US", { day: "numeric" }),
      iso,
      isToday: iso === todayISO,
    });
  }
  return days;
}

function getSkyBg(hour: number) {
  if (hour < 8) return "from-[#F7D7BE] via-[#FAE8D5] to-[#E6EDF0]";
  if (hour < 17) return "from-[#CFE3EC] via-[#E5F0F2] to-[#F7F3EC]";
  if (hour < 20) return "from-[#E8B296] via-[#F5D2B5] to-[#F7E8D8]";
  return "from-[#2D3652] via-[#465173] to-[#6D7491]";
}

function ProgressRing({ pct, size = 56 }: { pct: number; size?: number }) {
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#ECE6DC"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#C86D51"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute text-xs font-semibold text-[#3C3630]">{pct}%</span>
    </div>
  );
}

export function CozyPlanner({ data }: { data: any }) {
  const [tab, setTab] = useState<Tab>("today");
  const [hour, setHour] = useState(12);
  const [timerSec, setTimerSec] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [stepInputs, setStepInputs] = useState<Record<number, string>>({});
  const [pageInputs, setPageInputs] = useState<Record<number, string>>({});

  useEffect(() => {
    setHour(new Date().getHours());
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const todayISO = new Date().toISOString().split("T")[0];
  const last7 = getLastNDays(7);
  const last14 = getLastNDays(14);
  const skyBg = getSkyBg(hour);

  const isDoneToday = (habitId: number) =>
    data.habitLogs.some((l: any) => l.habitId === habitId && l.date === todayISO);

  const getStreak = (habitId: number) => {
    const dates = new Set(
      data.habitLogs
        .filter((l: any) => l.habitId === habitId)
        .map((l: any) => l.date)
    );
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const iso = new Date(Date.now() - i * 86400000).toISOString().split("T")[0];
      if (dates.has(iso)) streak++;
      else if (i > 0) break;
    }
    return streak;
  };

  const habitsDoneToday = data.habits.filter((h: any) => isDoneToday(h.id)).length;
  const bestStreak = data.habits.reduce(
    (max: number, h: any) => Math.max(max, getStreak(h.id)),
    0
  );
  const inBloomCount = data.habits.filter((h: any) => getStreak(h.id) >= 7).length;

  let weeklyHabitPct = 0;
  if (data.habits.length > 0) {
    const possible = data.habits.length * 7;
    const done = data.habits.reduce((sum: number, h: any) => {
      const c = last7.filter((d) =>
        data.habitLogs.some((l: any) => l.habitId === h.id && l.date === d.iso)
      ).length;
      return sum + c;
    }, 0);
    weeklyHabitPct = Math.round((done / possible) * 100);
  }

  const todayList = data.tasks.filter(
    (t: any) => !t.completed || t.dueDate === todayISO
  );
  const readingNow = (data.books || []).filter((b: any) => b.status === "reading");
  const wantToRead = (data.books || []).filter((b: any) => b.status === "want");
  const finishedBooks = (data.books || []).filter((b: any) => b.status === "finished");

  const navItems: { id: Tab; label: string; icon: any }[] = [
    { id: "today", label: "Today", icon: Sun },
    { id: "habits", label: "Habits", icon: Sprout },
    { id: "week", label: "Week", icon: Calendar },
    { id: "goals", label: "Goals", icon: Target },
    { id: "books", label: "Books", icon: BookOpen },
    { id: "focus", label: "Focus", icon: Flame },
    { id: "reflect", label: "Reflect", icon: NotebookPen },
  ];

  const mins = String(Math.floor(timerSec / 60)).padStart(2, "0");
  const secs = String(timerSec % 60).padStart(2, "0");

  return (
    <div className="min-h-screen bg-[#F5F0E7] text-[#2F2A24] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-56 lg:flex-col lg:fixed lg:inset-y-0 bg-[#EFE9DD] border-r border-[#E2DACB] p-5 justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#4F6B54] text-white flex items-center justify-center">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <p className="font-serif text-base font-semibold leading-tight text-[#2F2A24]">
                Cozy Life Planner
              </p>
              <p className="text-[11px] text-[#7A7164]">A calm home for your year</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-[#E4DDD0] text-[#2F2A24]"
                      : "text-[#6D6458] hover:bg-[#E8E2D5]/70 hover:text-[#2F2A24]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${active ? "text-[#C86D51]" : "text-[#8A8073]"}`}
                  />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="rounded-xl bg-[#F9F5EE] border border-[#E2DACB] p-3 text-[11px] text-[#6D6458]">
          <p className="font-semibold text-[#C86D51]">Live Sync</p>
          <p className="mt-0.5">Everything saves automatically to Neon.</p>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 lg:pl-56 pb-24 lg:pb-10">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
          {/* TODAY */}
          {tab === "today" && (
            <>
              <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-6 sm:p-7 shadow-[0_2px_10px_rgba(47,42,36,0.03)] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-7 space-y-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8A8073]">
                      {new Date().toLocaleDateString("en-US", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                    </p>
                    <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#2F2A24]">
                      {greeting}, Lilly
                    </h1>
                    <p className="mt-1.5 text-sm text-[#7A7164]">
                      Every pot on the windowsill is one of your habits. Keep it going and it grows; two weeks in a row and it flowers.
                    </p>
                  </div>

                  <div className="flex items-center gap-7">
                    <div>
                      <p className="font-serif text-2xl font-semibold">
                        {habitsDoneToday}
                        <span className="text-base text-[#9A9082]">
                          /{data.habits.length}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#7A7164]">habits today</p>
                    </div>
                    <div>
                      <p className="font-serif text-2xl font-semibold">{inBloomCount}</p>
                      <p className="text-[11px] text-[#7A7164]">in full bloom</p>
                    </div>
                    <div>
                      <p className="font-serif text-2xl font-semibold">{bestStreak}</p>
                      <p className="text-[11px] text-[#7A7164]">longest run, days</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setTab("habits")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#C86D51] px-4 py-2 text-xs font-medium text-white shadow-sm hover:bg-[#B86045]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add a habit
                  </button>
                </div>

                {/* Windowsill */}
                <div className="md:col-span-5 flex justify-center md:justify-end">
                  <div className="w-full max-w-[260px]">
                    <div
                      className={`relative h-40 w-full rounded-t-full border-[6px] border-[#FDFBF7] shadow-inner overflow-hidden bg-gradient-to-b ${skyBg}`}
                    >
                      <div
                        className={`absolute top-6 right-8 h-9 w-9 rounded-full ${
                          hour >= 20 || hour < 6
                            ? "bg-[#F5EED8] shadow-[0_0_16px_rgba(245,238,216,0.7)]"
                            : "bg-[#FBE3A1] shadow-[0_0_24px_rgba(251,227,161,0.9)]"
                        }`}
                      />
                      <div className="absolute -bottom-5 -left-6 h-16 w-48 rounded-full bg-[#8FA382]/70" />
                      <div className="absolute -bottom-6 -right-6 h-16 w-44 rounded-full bg-[#738A68]/80" />
                      <div className="absolute inset-x-0 top-1/2 h-1 bg-[#FDFBF7]" />
                      <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-[#FDFBF7]" />
                    </div>
                    <div className="h-3 w-full rounded-sm bg-[#DDD5C5] flex items-end justify-around px-2">
                      {data.habits.slice(0, 6).map((h: any, idx: number) => {
                        const streak = getStreak(h.id);
                        const potColor = potColors[idx % potColors.length];
                        const stemHeight = Math.min(28, 6 + streak * 2);
                        return (
                          <div
                            key={h.id}
                            className="flex flex-col items-center -mb-0.5"
                            title={`${h.name}: ${streak}d streak`}
                          >
                            {streak > 0 && (
                              <div className="flex flex-col items-center">
                                {streak >= 7 && (
                                  <div className="h-2.5 w-2.5 rounded-full bg-[#E5989B] -mb-1" />
                                )}
                                <div
                                  className="w-0.5 bg-[#4F6B54] rounded-full"
                                  style={{ height: `${stemHeight}px` }}
                                />
                              </div>
                            )}
                            <div
                              className="h-4 w-5 rounded-b-sm"
                              style={{ backgroundColor: potColor }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Today's Habit Tiles */}
                <div className="lg:col-span-8 space-y-6">
                  <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-6 space-y-5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-semibold uppercase tracking-widest text-[#7A7164]">
                        Today&apos;s Habits
                      </h2>
                      <button
                        onClick={() => setTab("habits")}
                        className="text-xs font-medium text-[#C86D51] hover:underline"
                      >
                        All habits &gt;
                      </button>
                    </div>

                    {["morning", "daytime", "evening"].map((slot) => {
                      const slotHabits = data.habits.filter(
                        (h: any) => h.timeOfDay === slot
                      );
                      if (slotHabits.length === 0) return null;
                      return (
                        <div key={slot} className="space-y-2.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A9082]">
                            {slot}
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {slotHabits.map((h: any) => {
                              const done = isDoneToday(h.id);
                              const streak = getStreak(h.id);
                              const colorCls =
                                habitTileColors[h.color] ?? habitTileColors.sage;
                              return (
                                <form
                                  key={h.id}
                                  action={toggleHabitDate.bind(null, h.id, todayISO)}
                                >
                                  <button
                                    type="submit"
                                    className={`w-full text-left rounded-2xl p-4 transition active:scale-[0.98] flex flex-col justify-between min-h-[108px] ${colorCls} ${
                                      done
                                        ? "ring-2 ring-[#4F6B54]"
                                        : "opacity-90 hover:opacity-100"
                                    }`}
                                  >
                                    <div className="flex items-start justify-between">
                                      <Sprout className="h-4 w-4 opacity-70" />
                                      <span
                                        className={`h-6 w-6 rounded-full flex items-center justify-center border ${
                                          done
                                            ? "bg-[#2F4031] border-[#2F4031] text-white"
                                            : "border-current/30 bg-white/40"
                                        }`}
                                      >
                                        {done && <Check className="h-3.5 w-3.5" />}
                                      </span>
                                    </div>
                                    <div>
                                      <p className="text-sm font-semibold leading-snug">
                                        {h.name}
                                      </p>
                                      <p className="mt-1 text-[11px] opacity-75">
                                        {streak} {streak === 1 ? "day" : "days"} in a row
                                      </p>
                                    </div>
                                  </button>
                                </form>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                    {data.habits.length === 0 && (
                      <p className="text-sm text-[#8A8073] py-6 text-center">
                        No habits yet — click <strong>Add a habit</strong> above to plant your first pot.
                      </p>
                    )}
                  </div>

                  {/* Short List for Today */}
                  <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-6 space-y-4">
                    <h2 className="text-xs font-semibold uppercase tracking-widest text-[#7A7164]">
                      A Short List for Today
                    </h2>
                    <form action={addTask} className="flex flex-wrap sm:flex-nowrap gap-2">
                      <input
                        name="title"
                        required
                        placeholder="Add grocery item, workout, or errand..."
                        className="flex-1 rounded-xl border border-[#DDD5C5] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#C86D51]"
                      />
                      <select
                        name="area"
                        defaultValue="personal"
                        className="rounded-xl border border-[#DDD5C5] bg-white px-2.5 py-2 text-xs"
                      >
                        <option value="personal">To-do</option>
                        <option value="grocery">Grocery</option>
                        <option value="exercise">Exercise</option>
                      </select>
                      <button
                        type="submit"
                        className="rounded-xl bg-[#4F6B54] px-4 py-2 text-xs font-medium text-white hover:bg-[#425B47]"
                      >
                        Add
                      </button>
                    </form>
                    <div className="space-y-2">
                      {todayList.slice(0, 6).map((t: any) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#E5DEC9] px-3 py-2 text-sm"
                        >
                          <form
                            action={toggleTask.bind(null, t.id, t.completed)}
                            className="flex items-center gap-2.5 min-w-0"
                          >
                            <button
                              type="submit"
                              className={`h-4 w-4 shrink-0 rounded border flex items-center justify-center ${
                                t.completed
                                  ? "bg-[#4F6B54] border-[#4F6B54] text-white"
                                  : "border-[#C7BFAF]"
                              }`}
                            >
                              {t.completed && <Check className="h-3 w-3" />}
                            </button>
                            <span
                              className={`truncate ${
                                t.completed ? "line-through text-[#9A9082]" : ""
                              }`}
                            >
                              {t.title}
                            </span>
                            <span className="text-[10px] uppercase tracking-wider text-[#9A9082]">
                              {t.area}
                            </span>
                          </form>
                          <form action={deleteTask.bind(null, t.id)}>
                            <button
                              type="submit"
                              className="text-[#C7BFAF] hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </form>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column: Water, Mood, Currently Reading */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-widest text-[#7A7164]">
                        Water
                      </span>
                      <span className="text-xs text-[#8A8073]">
                        {Math.max(0, 8 - data.checkin.waterGlasses)} to go
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="relative h-20 w-14 rounded-b-xl border-2 border-[#B8C4CC] overflow-hidden bg-white">
                        <div
                          className="absolute bottom-0 inset-x-0 bg-[#96C2DB] transition-all duration-300"
                          style={{
                            height: `${Math.min(
                              100,
                              (data.checkin.waterGlasses / 8) * 100
                            )}%`,
                          }}
                        />
                      </div>
                      <div className="flex-1 text-center">
                        <p className="font-serif text-3xl font-semibold">
                          {data.checkin.waterGlasses}{" "}
                          <span className="font-sans text-xs font-normal text-[#7A7164]">
                            of 8 glasses
                          </span>
                        </p>
                        <div className="mt-3 flex items-center justify-center gap-2">
                          <form action={updateWater.bind(null, -1)}>
                            <button
                              type="submit"
                              className="h-9 w-9 rounded-full bg-[#EFE9DD] hover:bg-[#E4DDD0] flex items-center justify-center text-[#5C5348]"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                          </form>
                          <form action={updateWater.bind(null, 1)}>
                            <button
                              type="submit"
                              className="h-9 w-9 rounded-full bg-[#C86D51] hover:bg-[#B86045] flex items-center justify-center text-white shadow-sm"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-5 space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#7A7164]">
                      How do you feel?
                    </p>
                    <div className="flex items-center justify-between gap-1">
                      {moods.map((m) => {
                        const active = data.checkin.mood === m.id;
                        return (
                          <form key={m.id} action={setMood.bind(null, m.id)}>
                            <button
                              type="submit"
                              className={`flex flex-col items-center gap-1 rounded-2xl px-2 py-2 transition ${
                                active
                                  ? "bg-[#EFE9DD] ring-2 ring-[#C86D51]"
                                  : "hover:bg-[#F3EEE4]"
                              }`}
                            >
                              <span className="text-2xl">{m.emoji}</span>
                              <span className="text-[10px] font-medium text-[#6D6458]">
                                {m.label}
                              </span>
                            </button>
                          </form>
                        );
                      })}
                    </div>
                  </div>

                  {readingNow.length > 0 && (
                    <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-widest text-[#7A7164]">
                          Currently Reading
                        </span>
                        <button
                          onClick={() => setTab("books")}
                          className="text-xs font-medium text-[#C86D51] hover:underline"
                        >
                          Books &gt;
                        </button>
                      </div>
                      <p className="font-semibold text-sm">{readingNow[0].title}</p>
                      {readingNow[0].totalPages > 0 && (
                        <p className="text-xs text-[#7A7164]">
                          Page {readingNow[0].currentPage} of {readingNow[0].totalPages}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* HABITS */}
          {tab === "habits" && (
            <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="font-serif text-3xl font-semibold">Habits</h1>
                  <p className="text-sm text-[#7A7164]">
                    This week&apos;s ring and your last fourteen days of showing up.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <ProgressRing pct={weeklyHabitPct} size={60} />
                  <div className="text-xs text-[#7A7164]">
                    <p className="font-semibold text-[#2F2A24]">This week</p>
                    <p>across {data.habits.length} habits</p>
                  </div>
                </div>
              </div>

              <form action={addHabit} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  name="name"
                  required
                  placeholder="New habit (e.g., Stretch for ten minutes)"
                  className="sm:col-span-5 rounded-xl border border-[#DDD5C5] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#C86D51]"
                />
                <select
                  name="timeOfDay"
                  defaultValue="morning"
                  className="sm:col-span-3 rounded-xl border border-[#DDD5C5] bg-white px-3 py-2.5 text-sm"
                >
                  <option value="morning">Morning</option>
                  <option value="daytime">Daytime</option>
                  <option value="evening">Evening</option>
                </select>
                <select
                  name="color"
                  defaultValue="sage"
                  className="sm:col-span-2 rounded-xl border border-[#DDD5C5] bg-white px-3 py-2.5 text-sm"
                >
                  <option value="sage">Sage</option>
                  <option value="sky">Sky</option>
                  <option value="butter">Butter</option>
                  <option value="peach">Peach</option>
                  <option value="blush">Blush</option>
                  <option value="lavender">Lavender</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-xl bg-[#C86D51] text-white font-medium text-sm py-2.5 hover:bg-[#B86045]"
                >
                  + Add
                </button>
              </form>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E5DEC9] text-[#8A8073]">
                      <th className="text-left pb-3 pr-4">Habit</th>
                      {last14.map((d) => (
                        <th key={d.iso} className="pb-3 px-1 text-center">
                          <div className={d.isToday ? "font-bold text-[#C86D51]" : ""}>
                            {d.dayNum}
                          </div>
                        </th>
                      ))}
                      <th className="pb-3 pl-2 text-right">Streak</th>
                      <th className="pb-3 w-6" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE9DD]">
                    {data.habits.map((h: any) => (
                      <tr key={h.id}>
                        <td className="py-3 pr-4 font-medium text-sm">{h.name}</td>
                        {last14.map((d) => {
                          const done = data.habitLogs.some(
                            (l: any) => l.habitId === h.id && l.date === d.iso
                          );
                          return (
                            <td key={d.iso} className="px-0.5 text-center">
                              <form action={toggleHabitDate.bind(null, h.id, d.iso)}>
                                <button
                                  type="submit"
                                  className={`mx-auto h-6 w-6 rounded-md border flex items-center justify-center transition ${
                                    done
                                      ? "bg-[#4F6B54] border-[#4F6B54] text-white"
                                      : "bg-white border-[#DDD5C5] hover:border-[#4F6B54]"
                                  }`}
                                >
                                  {done && <Check className="h-3 w-3" />}
                                </button>
                              </form>
                            </td>
                          );
                        })}
                        <td className="py-3 pl-2 text-right font-semibold text-[#C86D51]">
                          {getStreak(h.id)}d
                        </td>
                        <td className="py-3 text-right">
                          <form action={deleteHabit.bind(null, h.id)}>
                            <button
                              type="submit"
                              className="text-[#B5AB9C] hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </form>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* WEEK */}
          {tab === "week" && (
            <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-6 space-y-5">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Your Week</h1>
                <p className="text-sm text-[#7A7164]">
                  A calm week calendar for plans, workouts, and grocery runs.
                </p>
              </div>
              <form action={addTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  name="title"
                  required
                  placeholder="Add to the calendar (e.g., Grocery run, Walk, Dentist)"
                  className="sm:col-span-6 rounded-xl border border-[#DDD5C5] bg-white px-3.5 py-2.5 text-sm"
                />
                <select
                  name="area"
                  defaultValue="personal"
                  className="sm:col-span-2 rounded-xl border border-[#DDD5C5] bg-white px-3 py-2.5 text-sm"
                >
                  <option value="personal">Plan</option>
                  <option value="exercise">Exercise</option>
                  <option value="grocery">Grocery</option>
                  <option value="budget">Budget</option>
                </select>
                <input
                  name="dueDate"
                  type="date"
                  defaultValue={todayISO}
                  className="sm:col-span-2 rounded-xl border border-[#DDD5C5] bg-white px-2.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-xl bg-[#C86D51] text-white font-medium text-sm py-2.5"
                >
                  + Add
                </button>
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-7 gap-2.5">
                {last7.map((d) => {
                  const dayTasks = data.tasks.filter((t: any) => t.dueDate === d.iso);
                  return (
                    <div
                      key={d.iso}
                      className={`rounded-2xl border p-3 min-h-[160px] space-y-2 ${
                        d.isToday
                          ? "bg-[#EFE9DD] border-[#C86D51]"
                          : "bg-white border-[#E5DEC9]"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>{d.label}</span>
                        <span className={d.isToday ? "text-[#C86D51]" : "text-[#8A8073]"}>
                          {d.dayNum}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {dayTasks.map((t: any) => (
                          <form
                            key={t.id}
                            action={toggleTask.bind(null, t.id, t.completed)}
                          >
                            <button
                              type="submit"
                              className={`w-full text-left rounded-lg px-2 py-1.5 text-[11px] leading-snug ${
                                t.completed
                                  ? "line-through bg-[#F5F0E7] text-[#9A9082]"
                                  : "bg-[#DCE5DC] text-[#2F4031]"
                              }`}
                            >
                              {t.title}
                            </button>
                          </form>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* GOALS */}
          {tab === "goals" && (
            <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-6 space-y-6">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Goals and vision</h1>
                <p className="text-sm text-[#7A7164]">
                  Break each goal into small steps—tick a step and the ring moves.
                </p>
              </div>

              <form action={addGoal} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  name="objective"
                  required
                  placeholder="New goal (e.g., Run a gentle 5K, Save $10k)"
                  className="sm:col-span-6 rounded-xl border border-[#DDD5C5] bg-white px-3.5 py-2.5 text-sm"
                />
                <select
                  name="area"
                  defaultValue="budget"
                  className="sm:col-span-3 rounded-xl border border-[#DDD5C5] bg-white px-3 py-2.5 text-sm"
                >
                  <option value="budget">Budget & Money</option>
                  <option value="exercise">Health & Exercise</option>
                  <option value="home">Home</option>
                  <option value="life">Life</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-3 rounded-xl bg-[#C86D51] text-white font-medium text-sm py-2.5"
                >
                  + New goal
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.goals.map((g: any) => {
                  const steps = data.goalSteps.filter((s: any) => s.goalId === g.id);
                  const doneSteps = steps.filter((s: any) => s.done).length;
                  const pct =
                    steps.length > 0 ? Math.round((doneSteps / steps.length) * 100) : 0;
                  return (
                    <div
                      key={g.id}
                      className="rounded-2xl border border-[#E5DEC9] bg-white p-5 space-y-4"
                    >
                      <div className="flex items-center gap-4">
                        <ProgressRing pct={pct} />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-base text-[#2F2A24] truncate">
                            {g.objective}
                          </p>
                          <p className="text-xs text-[#8A8073] capitalize">
                            {g.area} · {doneSteps}/{steps.length} steps
                          </p>
                        </div>
                        <form action={deleteGoal.bind(null, g.id)}>
                          <button
                            type="submit"
                            className="text-[#B5AB9C] hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </form>
                      </div>

                      <div className="space-y-2">
                        {steps.map((s: any) => (
                          <div
                            key={s.id}
                            className="flex items-center justify-between gap-2 text-sm"
                          >
                            <form
                              action={toggleGoalStep.bind(null, s.id, s.done)}
                              className="flex items-center gap-2.5 min-w-0"
                            >
                              <button
                                type="submit"
                                className={`h-4 w-4 shrink-0 rounded border flex items-center justify-center ${
                                  s.done
                                    ? "bg-[#4F6B54] border-[#4F6B54] text-white"
                                    : "border-[#C7BFAF]"
                                }`}
                              >
                                {s.done && <Check className="h-3 w-3" />}
                              </button>
                              <span
                                className={
                                  s.done ? "line-through text-[#9A9082]" : "text-[#3C3630]"
                                }
                              >
                                {s.title}
                              </span>
                            </form>
                            <form action={deleteGoalStep.bind(null, s.id)}>
                              <button
                                type="submit"
                                className="text-[#C7BFAF] hover:text-rose-500"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </form>
                          </div>
                        ))}
                      </div>

                      <form
                        action={async () => {
                          const val = stepInputs[g.id] || "";
                          await addGoalStep(g.id, val);
                          setStepInputs((prev) => ({ ...prev, [g.id]: "" }));
                        }}
                        className="flex gap-2 pt-2 border-t border-[#F0EAE0]"
                      >
                        <input
                          value={stepInputs[g.id] || ""}
                          onChange={(e) =>
                            setStepInputs((prev) => ({ ...prev, [g.id]: e.target.value }))
                          }
                          placeholder="+ Add a step..."
                          className="flex-1 text-xs bg-[#FBF8F3] border border-[#E5DEC9] rounded-lg px-2.5 py-1.5"
                        />
                        <button
                          type="submit"
                          className="text-xs font-medium text-[#C86D51] px-2"
                        >
                          Add
                        </button>
                      </form>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* BOOKS */}
          {tab === "books" && (
            <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-6 space-y-6">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Books</h1>
                <p className="text-sm text-[#7A7164]">
                  Reading now, your shelf, and your want-to-read list.
                </p>
              </div>

              <form action={addBook} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  name="title"
                  required
                  placeholder="Book title"
                  className="sm:col-span-4 rounded-xl border border-[#DDD5C5] bg-white px-3.5 py-2.5 text-sm"
                />
                <input
                  name="author"
                  placeholder="Author"
                  className="sm:col-span-3 rounded-xl border border-[#DDD5C5] bg-white px-3.5 py-2.5 text-sm"
                />
                <input
                  name="totalPages"
                  type="number"
                  min={0}
                  placeholder="Pages"
                  className="sm:col-span-2 rounded-xl border border-[#DDD5C5] bg-white px-3 py-2.5 text-sm"
                />
                <select
                  name="status"
                  defaultValue="reading"
                  className="sm:col-span-2 rounded-xl border border-[#DDD5C5] bg-white px-2.5 py-2.5 text-sm"
                >
                  <option value="reading">Reading now</option>
                  <option value="want">Want to read</option>
                  <option value="finished">Finished</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-1 rounded-xl bg-[#C86D51] text-white font-medium text-sm py-2.5"
                >
                  +
                </button>
              </form>

              <div className="space-y-3">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-[#7A7164]">
                  Reading Now ({readingNow.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {readingNow.length === 0 && (
                    <p className="text-sm text-[#8A8073]">No books currently in progress.</p>
                  )}
                  {readingNow.map((b: any) => {
                    const pct =
                      b.totalPages > 0
                        ? Math.min(100, Math.round((b.currentPage / b.totalPages) * 100))
                        : 0;
                    return (
                      <div
                        key={b.id}
                        className="rounded-2xl border border-[#E5DEC9] bg-white p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-sm text-[#2F2A24]">{b.title}</p>
                            {b.author && (
                              <p className="text-xs text-[#8A8073]">{b.author}</p>
                            )}
                          </div>
                          <form action={deleteBook.bind(null, b.id)}>
                            <button
                              type="submit"
                              className="text-[#B5AB9C] hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </form>
                        </div>

                        {b.totalPages > 0 && (
                          <div className="space-y-1">
                            <div className="h-2 w-full rounded-full bg-[#EFE9DD] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#4F6B54] transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <p className="text-[11px] text-[#7A7164]">
                              Page {b.currentPage} of {b.totalPages} ({pct}%)
                            </p>
                          </div>
                        )}

                        <form
                          action={async () => {
                            const nextPage = parseInt(pageInputs[b.id] ?? "", 10);
                            if (Number.isNaN(nextPage)) return;
                            await updateBookProgress(b.id, nextPage, b.totalPages);
                            setPageInputs((prev) => ({ ...prev, [b.id]: "" }));
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="number"
                            min={0}
                            max={b.totalPages || undefined}
                            value={pageInputs[b.id] ?? ""}
                            onChange={(e) =>
                              setPageInputs((prev) => ({ ...prev, [b.id]: e.target.value }))
                            }
                            placeholder="Update page..."
                            className="flex-1 text-xs rounded-lg border border-[#DDD5C5] bg-[#FBF8F3] px-2.5 py-1.5"
                          />
                          <button
                            type="submit"
                            className="text-xs font-medium rounded-lg bg-[#4F6B54] text-white px-3 py-1.5"
                          >
                            Save
                          </button>
                        </form>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[#E5DEC9]">
                <div className="space-y-2.5">
                  <h2 className="text-xs font-semibold uppercase tracking-widest text-[#7A7164]">
                    Want to Read ({wantToRead.length})
                  </h2>
                  {wantToRead.map((b: any) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#E5DEC9] px-3 py-2 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium truncate">{b.title}</p>
                        {b.author && (
                          <p className="text-[11px] text-[#8A8073] truncate">{b.author}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <form action={setBookStatus.bind(null, b.id, "reading")}>
                          <button
                            type="submit"
                            className="rounded-lg bg-[#EFE9DD] px-2 py-1 text-[11px] font-medium text-[#4F473E] hover:bg-[#E4DDD0]"
                          >
                            Start
                          </button>
                        </form>
                        <form action={deleteBook.bind(null, b.id)}>
                          <button
                            type="submit"
                            className="text-[#B5AB9C] hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5">
                  <h2 className="text-xs font-semibold uppercase tracking-widest text-[#7A7164]">
                    Finished Shelf ({finishedBooks.length})
                  </h2>
                  {finishedBooks.map((b: any) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#DCE5DC]/60 border border-[#C6D4C7] px-3 py-2 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium truncate text-[#2F4031]">{b.title}</p>
                        {b.author && (
                          <p className="text-[11px] text-[#4F6B54] truncate">{b.author}</p>
                        )}
                      </div>
                      <form action={deleteBook.bind(null, b.id)}>
                        <button
                          type="submit"
                          className="text-[#7A947E] hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* FOCUS */}
          {tab === "focus" && (
            <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-10 flex flex-col items-center justify-center space-y-6 text-center max-w-lg mx-auto">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Focus Timer</h1>
                <p className="text-sm text-[#7A7164] mt-1">
                  A calm candle session to help you stay with one thing.
                </p>
              </div>
              <div className="h-28 w-28 rounded-full bg-[#F4DFD3] flex items-center justify-center shadow-inner">
                <Flame
                  className={`h-12 w-12 text-[#C86D51] ${
                    timerRunning ? "animate-pulse" : ""
                  }`}
                />
              </div>
              <p className="font-serif text-6xl font-semibold tracking-tight">
                {mins}:{secs}
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setTimerRunning((r) => !r)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#C86D51] text-white px-6 py-2.5 text-sm font-medium shadow-sm hover:bg-[#B86045]"
                >
                  {timerRunning ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                  {timerRunning ? "Pause" : "Start session"}
                </button>
                <button
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSec(25 * 60);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#EFE9DD] text-[#5C5348] px-5 py-2.5 text-sm font-medium hover:bg-[#E4DDD0]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              </div>
            </div>
          )}

          {/* REFLECT */}
          {tab === "reflect" && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-6 space-y-4">
                <div>
                  <h1 className="font-serif text-3xl font-semibold">Weekly Reflect</h1>
                  <p className="text-sm text-[#7A7164]">
                    A calm Sunday look-back to reset for next week.
                  </p>
                </div>
                <form action={saveWeeklyReview} className="space-y-3">
                  <input type="hidden" name="weekOf" value={todayISO} />
                  {[
                    {
                      name: "wins",
                      label: "What went well this week?",
                      val: data.review?.wins,
                    },
                    {
                      name: "bottlenecks",
                      label: "What felt heavy or got in the way?",
                      val: data.review?.bottlenecks,
                    },
                    {
                      name: "lessons",
                      label: "One thing to keep in mind",
                      val: data.review?.lessons,
                    },
                    {
                      name: "nextFocus",
                      label: "Focus for next week",
                      val: data.review?.nextFocus,
                    },
                  ].map((f) => (
                    <div key={f.name}>
                      <label className="text-xs font-medium text-[#6D6458]">
                        {f.label}
                      </label>
                      <textarea
                        name={f.name}
                        rows={2}
                        defaultValue={f.val ?? ""}
                        className="mt-1 w-full rounded-xl border border-[#DDD5C5] bg-white p-2.5 text-sm"
                      />
                    </div>
                  ))}
                  <button
                    type="submit"
                    className="rounded-xl bg-[#4F6B54] text-white px-5 py-2.5 text-sm font-medium hover:bg-[#425B47]"
                  >
                    Save Reflection
                  </button>
                </form>
              </div>

              <div className="rounded-3xl border border-[#E5DEC9] bg-[#FBF8F3] p-6 space-y-4">
                <h2 className="font-serif text-2xl font-semibold">Ideas & Notes</h2>
                <form action={addNote} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    name="title"
                    required
                    placeholder="Idea title"
                    className="sm:col-span-4 rounded-xl border border-[#DDD5C5] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    name="content"
                    required
                    placeholder="Jot down a thought..."
                    className="sm:col-span-6 rounded-xl border border-[#DDD5C5] bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 rounded-xl bg-[#2F2A24] text-white text-sm font-medium py-2"
                  >
                    Save
                  </button>
                </form>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {data.notes.map((n: any) => (
                    <div
                      key={n.id}
                      className="rounded-2xl border border-[#E5DEC9] bg-white p-4 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-sm">{n.title}</p>
                        <form action={deleteNote.bind(null, n.id)}>
                          <button
                            type="submit"
                            className="text-[#B5AB9C] hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      </div>
                      <p className="text-xs text-[#6D6458] whitespace-pre-wrap">
                        {n.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-[#EFE9DD]/95 backdrop-blur border-t border-[#E2DACB] flex items-center justify-around py-2 px-1 z-50">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-1.5 py-1 text-[9px] font-medium ${
                active ? "text-[#C86D51]" : "text-[#7A7164]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}