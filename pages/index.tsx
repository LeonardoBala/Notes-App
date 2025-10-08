// pages/index.tsx
import React, { useState } from "react";
import { useNotesDatabase } from "../hooks/useNotesDatabase";
import { usePokemon } from "../hooks/usePokemon";
import NoteForm from "../components/NoteForm";
import NoteCard from "../components/NoteCard";
import SideBar from "../components/SideBar";
import UserGreeting from "../components/UserGreeting";
import { supabase } from "../lib/supabaseClient";
import { Note } from "../types";

export default function HomePage() {
  const { notes, loading, error, createNote, updateNote, deleteNote } = useNotesDatabase();
  const { pokemon, fetchRandomPokemon } = usePokemon();
  const [editing, setEditing] = useState<Note | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  async function saveNote(n: Note) {
    try {
      if (editing) {
        // Update existing note (keep existing Pokemon)
        await updateNote(n.id, {
          title: n.title,
          content: n.content,
          tags: n.tags,
          tasks: n.tasks,
        });
      } else {
        // Create new note with random Pokemon
        await createNote({
          title: n.title,
          content: n.content,
          tags: n.tags,
          tasks: n.tasks,
          pokemon: pokemon || undefined,
        });
      }
      setEditing(null);
      setShowCreateForm(false);
    } catch (err) {
      console.error('Failed to save note:', err);
      alert('Failed to save note. Please try again.');
    }
  }

  async function handleDeleteNote(id: string) {
    if (!confirm("Delete this note?")) return;
    try {
      await deleteNote(id);
    } catch (err) {
      console.error('Failed to delete note:', err);
      alert('Failed to delete note. Please try again.');
    }
  }

  async function handleCreateNew() {
    setEditing(null);
    setShowCreateForm(true);
    // Fetch a random Pokemon for the new note
    await fetchRandomPokemon();
  }

  function handleEdit(id: string) {
    const note = notes.find(x => x.id === id);
    if (note) {
      setEditing(note);
      setShowCreateForm(true);
    }
  }

  function handleCancel() {
    setEditing(null);
    setShowCreateForm(false);
  }

  // Logout function
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      // Optionally redirect to login page or show success message
      console.log('Logged out successfully');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  // Filter notes based on search query
  const filteredNotes = notes.filter(note => {
    if (!searchQuery.trim()) return true;
    
    const query = searchQuery.toLowerCase();
    return (
      note.title.toLowerCase().includes(query) ||
      note.content.toLowerCase().includes(query) ||
      note.tags?.some(tag => tag.toLowerCase().includes(query)) ||
      note.pokemon?.name.toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <SideBar />
      <div className="p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">My Notes</h1>
              <UserGreeting />
            </div>
            <div className="flex items-center gap-3">
            <button
              onClick={handleCreateNew}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              + Create New Note
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
              title="Logout"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex justify-center">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search notes by title, content, tags, or Pokemon..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-500 focus:outline-none focus:placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        <section>
          <h2 className="text-lg font-semibold mb-3">
            {searchQuery ? `Search Results (${filteredNotes.length} of ${notes.length})` : `Notes (${notes.length})`}
          </h2>
          
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              Error: {error}
            </div>
          )}
          
          {loading ? (
            <div className="text-slate-600 mb-4">Loading notes...</div>
          ) : filteredNotes.length === 0 && !searchQuery ? (
            <div className="text-slate-600 mb-4">No notes yet — create your first one!</div>
          ) : filteredNotes.length === 0 && searchQuery ? (
            <div className="text-center py-8">
              <div className="text-slate-500 mb-2">No notes found matching "{searchQuery}"</div>
              <button
                onClick={() => setSearchQuery('')}
                className="text-blue-600 hover:text-blue-700 text-sm"
              >
                Clear search
              </button>
            </div>
          ) : null}
          
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredNotes.map((note) => (
              <NoteCard 
                key={note.id} 
                note={note} 
                onDelete={handleDeleteNote} 
                onEdit={handleEdit}
                searchQuery={searchQuery}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Modal/Popup for creating/editing notes */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">
                  {editing ? 'Edit Note' : 'Create New Note'}
                </h3>
                <button
                  onClick={handleCancel}
                  className="text-slate-400 hover:text-slate-600 text-xl"
                >
                  ×
                </button>
              </div>
              <NoteForm 
                initial={editing ?? undefined} 
                onSave={saveNote} 
                onCancel={handleCancel} 
              />
              
              {/* Pokemon Preview for new notes */}
              {!editing && pokemon && (
                <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <img
                      src={pokemon.sprites.other?.['official-artwork']?.front_default || pokemon.sprites.front_default}
                      alt={pokemon.name}
                      className="w-12 h-12 object-contain"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-700">
                        🎁 Random Pokemon Gift: {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
                      </p>
                      <div className="flex gap-1 mt-1">
                        {pokemon.types.map((type, index) => (
                          <span
                            key={index}
                            className="text-xs px-2 py-1 rounded-full bg-white border"
                          >
                            {type.type.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
