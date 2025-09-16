import React, { useState } from 'react';
import type { Tag } from '../types';
import { PlusIcon, PencilIcon, TrashIcon, CheckIcon, XIcon } from './Icons';

interface TagManagerProps {
  tags: Tag[];
  onAddTag: (name: string) => void;
  onUpdateTag: (id: string, newName: string) => void;
  onDeleteTag: (id: string) => void;
}

const TagManager: React.FC<TagManagerProps> = ({ tags, onAddTag, onUpdateTag, onDeleteTag }) => {
    const [newTagName, setNewTagName] = useState('');
    const [editingTagId, setEditingTagId] = useState<string | null>(null);
    const [editingTagName, setEditingTagName] = useState('');

    const handleAddTag = (e: React.FormEvent) => {
        e.preventDefault();
        if (newTagName.trim()) {
            onAddTag(newTagName.trim());
            setNewTagName('');
        }
    };

    const handleStartEditing = (tag: Tag) => {
        setEditingTagId(tag.id);
        setEditingTagName(tag.name);
    };

    const handleCancelEditing = () => {
        setEditingTagId(null);
        setEditingTagName('');
    };

    const handleSaveChanges = (tagId: string) => {
        if (editingTagName.trim()) {
            onUpdateTag(tagId, editingTagName.trim());
            handleCancelEditing();
        }
    };

    const sortedTags = [...tags].sort((a, b) => a.name.localeCompare(b.name));

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md animate-fade-in max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">Manage Tags</h2>

            {/* Add Tag Form */}
            <form onSubmit={handleAddTag} className="flex gap-4 mb-8">
                <input
                    type="text"
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    placeholder="New tag name..."
                    className="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                    aria-label="New tag name"
                />
                <button
                    type="submit"
                    className="flex items-center gap-2 px-4 py-2 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm disabled:bg-indigo-300"
                    disabled={!newTagName.trim()}
                    aria-label="Add new tag"
                >
                    <PlusIcon className="w-5 h-5" />
                    <span>Add</span>
                </button>
            </form>

            {/* Tag List */}
            <div className="space-y-3">
                {sortedTags.length > 0 ? sortedTags.map(tag => (
                    <div key={tag.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                        {editingTagId === tag.id ? (
                            <>
                                <input
                                    type="text"
                                    value={editingTagName}
                                    onChange={(e) => setEditingTagName(e.target.value)}
                                    className="flex-grow px-3 py-1 border border-indigo-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-transparent"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleSaveChanges(tag.id);
                                        if (e.key === 'Escape') handleCancelEditing();
                                    }}
                                    autoFocus
                                />
                                <div className="flex items-center ml-4 gap-2">
                                    <button onClick={() => handleSaveChanges(tag.id)} className="p-2 text-green-600 hover:bg-green-100 dark:hover:bg-gray-600 rounded-full" aria-label="Save tag name">
                                        <CheckIcon className="w-5 h-5" />
                                    </button>
                                    <button onClick={handleCancelEditing} className="p-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full" aria-label="Cancel editing">
                                        <XIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <span className="text-gray-700 dark:text-gray-300 font-medium">{tag.name}</span>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => handleStartEditing(tag)} className="p-2 text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-gray-600 rounded-full" aria-label={`Edit tag ${tag.name}`}>
                                        <PencilIcon className="w-5 h-5" />
                                    </button>
                                    <button onClick={() => onDeleteTag(tag.id)} className="p-2 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-100 dark:hover:bg-gray-600 rounded-full" aria-label={`Delete tag ${tag.name}`}>
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )) : (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-4">No tags created yet.</p>
                )}
            </div>
        </div>
    );
};

export default TagManager;
