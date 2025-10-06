// Create and edit note form
// components/NoteForm.tsx
"use client";

import React, { useEffect, useState } from "react";
import { Note } from "../types";

type Props = {
  initial?: Partial<Note>;
  onSave: (note: Note) => void;
  onCancel?: () => void;
};

export default function NoteForm({ initial = {}, onSave, onCancel }: Props) {
  const [title, setTitle] = useState(initial.title ?? "");
  const [content, setContent] = useState(initial.content ?? "");
  const [tagsInput, setTagsInput] = useState(
    (initial.tags ?? []).join(", ")
  );

  useEffect(() => {
    // sync when initial changes (useful for edit)
    // Only update if initial has an id (meaning it's an existing note)
    if (initial.id) {
      setTitle(initial.title ?? "");
      setContent(initial.content ?? "");
      setTagsInput((initial.tags ?? []).join(", "));
    }
  }, [initial.id]);

  function parseTags(raw: string) {
    return raw
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
  }

  function handleSave() {
    const now = new Date().toISOString();
    const newNote: Note = {
      id:
        (initial as Note)?.id ??
        (typeof crypto !== "undefined" && "randomUUID" in crypto
          ? (crypto as any).randomUUID()
          : `${Date.now()}`),
      title: title.trim(),
      content: content.trim(),
      tags: parseTags(tagsInput),
      tasks: initial.tasks ?? [],
      createdAt: (initial as Note)?.createdAt ?? now,
      updatedAt: (initial as Note)?.createdAt ? now : undefined,
    };
    onSave(newNote);
    // clear fields if creating new
    if (!(initial as Note)?.id) {
      setTitle("");
      setContent("");
      setTagsInput("");
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSave();
      }}
      className="space-y-3 bg-white p-4 rounded shadow"
    >
      <div>
        <label className="block text-xs font-medium text-slate-700">Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border rounded px-3 py-2 mt-1"
          placeholder="Give your note a title"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700">Content</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          className="w-full border rounded px-3 py-2 mt-1"
          placeholder="Write anything... (supports markdown if you add preview later)"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700">Tags (comma separated)</label>
        <input
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          className="w-full border rounded px-3 py-2 mt-1"
          placeholder="work, personal, ideas"
        />
      </div>

      <div className="flex gap-2">
        <button type="submit" className="px-4 py-2 bg-slate-800 text-white rounded">
          Save
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="px-4 py-2 border rounded">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
