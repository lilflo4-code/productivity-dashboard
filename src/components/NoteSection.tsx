"use client";

import { useRef } from "react";
import { Plus, Trash2 } from "lucide-react";
import { addNote, deleteNote } from "@/app/actions";

type Note = {
  id: number;
  title: string;
  content: string;
  updatedAt: Date;
};

export function NoteSection({ notes }: { notes: Note[] }) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-zinc-900">Quick Notes</h2>

      <form
        ref={formRef}
        action={async (formData) => {
          await addNote(formData);
          formRef.current?.reset();
        }}
        className="mb-4 space-y-2"
      >
        <input
          name="title"
          required
          placeholder="Note title"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
        />
        <textarea
          name="content"
          required
          rows={3}
          placeholder="Jot something down..."
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          <Plus className="h-4 w-4" /> Save Note
        </button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2">
        {notes.length === 0 && (
          <p className="col-span-full py-4 text-center text-sm text-zinc-400">
            No notes yet.
          </p>
        )}
        {notes.map((note) => (
          <div
            key={note.id}
            className="flex flex-col justify-between rounded-lg border border-zinc-200 bg-zinc-50/70 p-3"
          >
            <div>
              <div className="mb-1 flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-zinc-900">{note.title}</h3>
                <button
                  onClick={() => deleteNote(note.id)}
                  className="text-zinc-400 hover:text-red-600"
                  aria-label="Delete note"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="whitespace-pre-wrap text-xs text-zinc-600">{note.content}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}