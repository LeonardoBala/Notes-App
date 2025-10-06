import { useLocalStorage } from '../hooks/useLocalStorage';
import { Note } from '../types';

// Custom hook for notes management
export function useNotes() {
  const [notes, setNotes] = useLocalStorage<Note[]>('notes', []);

  // Create a new note
  function createNote(noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) {
    const newNote: Note = {
      ...noteData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setNotes([newNote, ...notes]);
    return newNote;
  }

  // Update an existing note
  function updateNote(id: string, updates: Partial<Omit<Note, 'id' | 'createdAt'>>) {
    setNotes(prevNotes => 
      prevNotes.map(note => 
        note.id === id 
          ? { ...note, ...updates, updatedAt: new Date().toISOString() }
          : note
      )
    );
  }

  // Delete a note
  function deleteNote(id: string) {
    setNotes(prevNotes => prevNotes.filter(note => note.id !== id));
  }

  // Get a note by ID
  function getNoteById(id: string): Note | undefined {
    return notes.find(note => note.id === id);
  }

  // Get notes by tag
  function getNotesByTag(tag: string): Note[] {
    return notes.filter(note => note.tags?.includes(tag));
  }

  // Search notes by title or content
  function searchNotes(query: string): Note[] {
    const lowercaseQuery = query.toLowerCase();
    return notes.filter(note => 
      note.title.toLowerCase().includes(lowercaseQuery) ||
      note.content.toLowerCase().includes(lowercaseQuery)
    );
  }

  // Get all unique tags
  function getAllTags(): string[] {
    const allTags = notes.flatMap(note => note.tags || []);
    return [...new Set(allTags)];
  }

  return {
    notes,
    createNote,
    updateNote,
    deleteNote,
    getNoteById,
    getNotesByTag,
    searchNotes,
    getAllTags,
  };
}

// Helper function to generate unique IDs
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
