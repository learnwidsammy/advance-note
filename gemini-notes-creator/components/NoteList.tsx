import React from 'react';
import type { Note, Tag } from '../types';
import NoteCard from './NoteCard';

interface NoteListProps {
  notes: Note[];
  tags: Tag[];
  onSelectNote: (note: Note) => void;
  onDeleteNote: (noteId: string) => void;
  onToggleFavorite: (noteId: string) => void;
  onToggleArchive: (noteId: string) => void;
}

const NoteList: React.FC<NoteListProps> = ({ notes, tags, onSelectNote, onDeleteNote, onToggleFavorite, onToggleArchive }) => {
  if (notes.length === 0) {
    return (
        <div className="text-center py-20">
            <h2 className="text-2xl font-semibold text-gray-500 dark:text-gray-400">No notes yet!</h2>
            <p className="text-gray-400 dark:text-gray-500 mt-2">Click the '+' button to create your first note.</p>
        </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {notes.map(note => (
        <NoteCard 
            key={note.id} 
            note={note} 
            tags={tags} 
            onSelect={onSelectNote} 
            onDelete={onDeleteNote}
            onToggleFavorite={onToggleFavorite}
            onToggleArchive={onToggleArchive}
        />
      ))}
    </div>
  );
};

export default NoteList;