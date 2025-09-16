import React from 'react';
import type { Note, Tag } from '../types';
import { StarIcon, ArchiveIcon, TrashIcon } from './Icons';

interface NoteCardProps {
  note: Note;
  tags: Tag[];
  onSelect: (note: Note) => void;
  onDelete: (noteId: string) => void;
  onToggleFavorite: (noteId: string) => void;
  onToggleArchive: (noteId: string) => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ note, tags, onSelect, onDelete, onToggleFavorite, onToggleArchive }) => {
  const noteTags = tags.filter(tag => note.tagIds.includes(tag.id));
  
  const handleActionClick = (e: React.MouseEvent, action: () => void) => {
      e.stopPropagation();
      action();
  }

  return (
    <div
      className={`p-5 rounded-xl shadow-md cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between h-full animate-slide-in ${note.color} dark:shadow-none dark:hover:ring-1 dark:ring-inset dark:ring-white/10`}
      onClick={() => onSelect(note)}
    >
      <div>
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 truncate mb-2">{note.title}</h3>
        <p className="text-gray-600 dark:text-gray-300 text-sm break-words line-clamp-4">{note.content.replace(/<[^>]+>/g, '')}</p>
      </div>
      <div className="mt-4 flex flex-col">
        <div className="flex flex-wrap gap-2 mb-2">
          {noteTags.map(tag => (
            <span key={tag.id} className="bg-gray-200/50 dark:bg-gray-700/50 backdrop-blur-sm text-gray-700 px-2 py-1 text-xs font-semibold rounded-full dark:text-gray-200">
              {tag.name}
            </span>
          ))}
        </div>
        <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-900/5 dark:border-gray-50/10">
            <p className="text-xs text-gray-400 dark:text-gray-500">{new Date(note.updatedAt).toLocaleDateString()}</p>
            <div className="flex items-center space-x-1">
                <button onClick={(e) => handleActionClick(e, () => onToggleFavorite(note.id))} className="text-gray-400 hover:text-amber-500 dark:text-gray-500 dark:hover:text-amber-400 p-1 rounded-full transition-colors" aria-label="Toggle favorite">
                    <StarIcon className="h-4 w-4" filled={note.isFavorite} />
                </button>
                 <button onClick={(e) => handleActionClick(e, () => onToggleArchive(note.id))} className="text-gray-400 hover:text-blue-500 dark:text-gray-500 dark:hover:text-blue-400 p-1 rounded-full transition-colors" aria-label="Toggle archive">
                    <ArchiveIcon className="h-4 w-4" />
                </button>
                <button onClick={(e) => handleActionClick(e, () => onDelete(note.id))} className="text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 p-1 rounded-full transition-colors" aria-label="Delete note">
                    <TrashIcon className="h-4 w-4" />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default NoteCard;