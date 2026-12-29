"use client";

import { useRef } from "react";
import { CheckCircle2, Circle, Trash2, Plus } from "lucide-react";
import { addTask, toggleTask, deleteTask } from "@/app/actions";

type Task = {
  id: number;
  title: string;
  completed: boolean;
  priority: string;
  dueDate: string | null;
};

const priorityStyles: Record<string, string> = {
  high: "bg-red-100 text-red-700 border-red-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  low: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

export function TaskSection({ tasks }: { tasks: Task[] }) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-900">Tasks</h2>
        <span className="text-xs font-medium text-zinc-500">
          {tasks.filter((t) => !t.completed).length} remaining
        </span>
      </div>

      <form
        ref={formRef}
        action={async (formData) => {
          await addTask(formData);
          formRef.current?.reset();
        }}
        className="mb-4 flex flex-wrap gap-2"
      >
        <input
          name="title"
          required
          placeholder="Add a new task..."
          className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
        />
        <select
          name="priority"
          defaultValue="medium"
          className="rounded-lg border border-zinc-300 px-2.5 py-2 text-sm outline-none focus:border-zinc-900"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input
          name="dueDate"
          type="date"
          className="rounded-lg border border-zinc-300 px-2.5 py-2 text-sm outline-none focus:border-zinc-900"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </form>

      <ul className="space-y-2">
        {tasks.length === 0 && (
          <p className="py-6 text-center text-sm text-zinc-400">No tasks yet.</p>
        )}
        {tasks.map((task) => (
          <li
            key={task.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-zinc-100 bg-zinc-50/60 px-3 py-2.5"
          >
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => toggleTask(task.id, task.completed)}
                className="text-zinc-500 hover:text-zinc-900 shrink-0"
                aria-label="Toggle task"
              >
                {task.completed ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <Circle className="h-5 w-5" />
                )}
              </button>
              <div className="min-w-0">
                <p
                  className={`truncate text-sm font-medium ${
                    task.completed ? "line-through text-zinc-400" : "text-zinc-900"
                  }`}
                >
                  {task.title}
                </p>
                {task.dueDate && (
                  <p className="text-xs text-zinc-500">Due {task.dueDate}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${
                  priorityStyles[task.priority] ?? priorityStyles.medium
                }`}
              >
                {task.priority}
              </span>
              <button
                onClick={() => deleteTask(task.id)}
                className="text-zinc-400 hover:text-red-600"
                aria-label="Delete task"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}