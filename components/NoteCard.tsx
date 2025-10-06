// components/NoteCard.tsx
"use client";

import React from "react";
import { Note } from "../types";

type Props = {
  note: Note;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  searchQuery?: string;
};

// Helper function to highlight search terms
function highlightText(text: string, query: string) {
  if (!query.trim()) return text;
  
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  
  return parts.map((part, index) => 
    regex.test(part) ? (
      <mark key={index} className="bg-yellow-200 px-1 rounded">
        {part}
      </mark>
    ) : part
  );
}

export default function NoteCard({ note, onEdit, onDelete, searchQuery }: Props) {
  return (
    <article className="border rounded-lg p-4 shadow-sm bg-white relative">
      <div className="flex justify-between items-start">
        <h3 className="text-lg font-semibold">
          {searchQuery ? highlightText(note.title || "Untitled", searchQuery) : (note.title || "Untitled")}
        </h3>
        <div className="flex gap-2">
          {onEdit && (
            <button
              aria-label={`Edit ${note.title}`}
              onClick={() => onEdit(note.id)}
              className="text-sm px-2 py-1 border rounded"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              aria-label={`Delete ${note.title}`}
              onClick={() => onDelete(note.id)}
              className="text-sm px-2 py-1 border rounded text-red-600"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      <p className="mt-2 text-sm text-slate-700 line-clamp-3">
        {searchQuery ? highlightText(note.content || "No content", searchQuery) : (note.content || <i>No content</i>)}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {note.tags?.map((t) => (
          <span
            key={t}
            className="text-xs px-2 py-1 rounded-full bg-slate-100 border"
          >
            {t}
          </span>
        ))}
      </div>

      <div className="mt-3 text-xs text-slate-500">
        Created: {new Date(note.createdAt).toLocaleString()}
        {note.updatedAt ? ` — Updated: ${new Date(note.updatedAt).toLocaleString()}` : ""}
      </div>

      {/* Pokemon Gift in bottom right corner */}
      {note.pokemon && (
        <div className="absolute bottom-2 right-2 flex flex-col items-center">
          <div className="relative group">
            <img
              src={note.pokemon.sprites.other?.['official-artwork']?.front_default || note.pokemon.sprites.front_default}
              alt={note.pokemon.name}
              className="w-12 h-12 object-contain hover:scale-110 transition-transform duration-200"
              title={`${note.pokemon.name.charAt(0).toUpperCase() + note.pokemon.name.slice(1)}`}
            />
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
              {note.pokemon.name.charAt(0).toUpperCase() + note.pokemon.name.slice(1)}
            </div>
          </div>
          <div className="flex gap-1 mt-1">
            {note.pokemon.types.map((type, index) => (
              <span
                key={index}
                className="text-xs px-1 py-0.5 rounded bg-slate-200 text-slate-700"
              >
                {type.type.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
