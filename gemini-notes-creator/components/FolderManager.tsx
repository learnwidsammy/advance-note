import React, { useState } from 'react';
import type { Folder } from '../types';
import { PlusIcon, PencilIcon, TrashIcon, CheckIcon, XIcon } from './Icons';

interface FolderManagerProps {
  folders: Folder[];
  onAddFolder: (name: string) => void;
  onUpdateFolder: (id: string, newName: string) => void;
  onDeleteFolder: (id: string) => void;
}

const FolderManager: React.FC<FolderManagerProps> = ({ folders, onAddFolder, onUpdateFolder, onDeleteFolder }) => {
    const [newFolderName, setNewFolderName] = useState('');
    const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
    const [editingFolderName, setEditingFolderName] = useState('');

    const handleAddFolder = (e: React.FormEvent) => {
        e.preventDefault();
        if (newFolderName.trim()) {
            onAddFolder(newFolderName.trim());
            setNewFolderName('');
        }
    };

    const handleStartEditing = (folder: Folder) => {
        setEditingFolderId(folder.id);
        setEditingFolderName(folder.name);
    };

    const handleCancelEditing = () => {
        setEditingFolderId(null);
        setEditingFolderName('');
    };

    const handleSaveChanges = (folderId: string) => {
        if (editingFolderName.trim()) {
            onUpdateFolder(folderId, editingFolderName.trim());
            handleCancelEditing();
        }
    };

    const sortedFolders = [...folders].sort((a, b) => a.name.localeCompare(b.name));

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md animate-fade-in max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">Manage Folders</h2>

            {/* Add Folder Form */}
            <form onSubmit={handleAddFolder} className="flex gap-4 mb-8">
                <input
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="New folder name..."
                    className="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                    aria-label="New folder name"
                />
                <button
                    type="submit"
                    className="flex items-center gap-2 px-4 py-2 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm disabled:bg-indigo-300"
                    disabled={!newFolderName.trim()}
                    aria-label="Add new folder"
                >
                    <PlusIcon className="w-5 h-5" />
                    <span>Add</span>
                </button>
            </form>

            {/* Folder List */}
            <div className="space-y-3">
                {sortedFolders.length > 0 ? sortedFolders.map(folder => (
                    <div key={folder.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                        {editingFolderId === folder.id ? (
                            <>
                                <input
                                    type="text"
                                    value={editingFolderName}
                                    onChange={(e) => setEditingFolderName(e.target.value)}
                                    className="flex-grow px-3 py-1 border border-indigo-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-transparent"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleSaveChanges(folder.id);
                                        if (e.key === 'Escape') handleCancelEditing();
                                    }}
                                    autoFocus
                                />
                                <div className="flex items-center ml-4 gap-2">
                                    <button onClick={() => handleSaveChanges(folder.id)} className="p-2 text-green-600 hover:bg-green-100 dark:hover:bg-gray-600 rounded-full" aria-label="Save folder name">
                                        <CheckIcon className="w-5 h-5" />
                                    </button>
                                    <button onClick={handleCancelEditing} className="p-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full" aria-label="Cancel editing">
                                        <XIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <span className="text-gray-700 dark:text-gray-300 font-medium">{folder.name}</span>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => handleStartEditing(folder)} className="p-2 text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-gray-600 rounded-full" aria-label={`Edit folder ${folder.name}`}>
                                        <PencilIcon className="w-5 h-5" />
                                    </button>
                                    <button onClick={() => onDeleteFolder(folder.id)} className="p-2 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-100 dark:hover:bg-gray-600 rounded-full" aria-label={`Delete folder ${folder.name}`}>
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )) : (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-4">No folders created yet.</p>
                )}
            </div>
        </div>
    );
};

export default FolderManager;