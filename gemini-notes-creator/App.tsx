import React, { useState, useEffect, useMemo } from 'react';
import type { Note, Folder, Tag, View, SortBy, SortDirection } from './types';
import Sidebar from './components/Sidebar';
import NoteList from './components/NoteList';
import NoteEditor from './components/NoteEditor';
import Fab from './components/Fab';
import FolderManager from './components/FolderManager';
import TagManager from './components/TagManager';
import { useAuth } from './contexts/AuthContext';
import ProfileDropdown from './components/ProfileDropdown';
import { MenuIcon, SearchIcon, SunIcon, MoonIcon, ArrowUpIcon, ArrowDownIcon } from './components/Icons';

// Helper for localStorage
const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(error);
    }
  };
  return [storedValue, setValue];
};

const App: React.FC = () => {
    const { user } = useAuth();
    const [notes, setNotes] = useLocalStorage<Note[]>('notes', []);
    const [folders, setFolders] = useLocalStorage<Folder[]>('folders', []);
    const [tags, setTags] = useLocalStorage<Tag[]>('tags', []);
    const [currentView, setCurrentView] = useState<View>('all_notes');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [noteToEdit, setNoteToEdit] = useState<Note | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<SortBy>('updatedAt');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

    const [isDarkMode, setIsDarkMode] = useState(() => {
        if (typeof window !== 'undefined') {
             // Check for saved preference first
            const savedMode = window.localStorage.getItem('darkMode');
            if (savedMode !== null) {
                return JSON.parse(savedMode);
            }
            return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        return false;
    });

    useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('darkMode', 'true');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('darkMode', 'false');
        }
    }, [isDarkMode]);

    const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

    // CRUD for Notes
    const handleSaveNote = (note: Note) => {
        setNotes(prevNotes => {
            const existingIndex = prevNotes.findIndex(n => n.id === note.id);
            if (existingIndex > -1) {
                const newNotes = [...prevNotes];
                newNotes[existingIndex] = note;
                return newNotes;
            }
            return [...prevNotes, note];
        });
    };

    const handleDeleteNote = (noteId: string) => {
        if (window.confirm('Are you sure you want to delete this note?')) {
            setNotes(prev => prev.filter(n => n.id !== noteId));
        }
    };

    const handleToggleFavorite = (noteId: string) => {
        setNotes(notes => notes.map(n => n.id === noteId ? { ...n, isFavorite: !n.isFavorite } : n));
    };

    const handleToggleArchive = (noteId: string) => {
        setNotes(notes => notes.map(n => n.id === noteId ? { ...n, isArchived: !n.isArchived } : n));
    };


    const handleOpenEditor = (note: Note | null) => {
        setNoteToEdit(note);
        setIsEditorOpen(true);
    };

    // CRUD for Folders
    const handleAddFolder = (name: string) => {
        const newFolder: Folder = { id: `folder_${Date.now()}`, name };
        setFolders(prev => [...prev, newFolder]);
    };

    const handleUpdateFolder = (id: string, newName: string) => {
        setFolders(prev => prev.map(f => f.id === id ? { ...f, name: newName } : f));
    };

    const handleDeleteFolder = (id: string) => {
        if (window.confirm('Are you sure you want to delete this folder? All notes within it will become uncategorized.')) {
            setFolders(prev => prev.filter(f => f.id !== id));
            setNotes(prev => prev.map(n => n.folderId === id ? { ...n, folderId: null } : n));
        }
    };

    // CRUD for Tags
    const handleAddTag = (name: string) => {
        const newTag: Tag = { id: `tag_${Date.now()}`, name };
        setTags(prev => [...prev, newTag]);
    };
    
    const handleCreateTag = (name: string): Tag => {
        const existingTag = tags.find(t => t.name.toLowerCase() === name.toLowerCase());
        if (existingTag) return existingTag;

        const newTag: Tag = { id: `tag_${Date.now()}`, name };
        setTags(prev => [...prev, newTag]);
        return newTag;
    };

    const handleUpdateTag = (id: string, newName: string) => {
        setTags(prev => prev.map(t => t.id === id ? { ...t, name: newName } : t));
    };

    const handleDeleteTag = (id: string) => {
        if (window.confirm('Are you sure you want to delete this tag? It will be removed from all notes.')) {
            setTags(prev => prev.filter(t => t.id !== id));
            setNotes(prev => prev.map(n => ({...n, tagIds: n.tagIds.filter(tagId => tagId !== id)})));
        }
    };

    // Filtering and Sorting Logic
    const filteredAndSortedNotes = useMemo(() => {
        let filteredNotes;

        // View filtering
        switch (currentView) {
            case 'all_notes':
                filteredNotes = notes.filter(n => !n.isArchived);
                break;
            case 'favorites':
                filteredNotes = notes.filter(n => n.isFavorite && !n.isArchived);
                break;
            case 'archive':
                filteredNotes = notes.filter(n => n.isArchived);
                break;
            default:
                 // Should not happen, but as a fallback
                filteredNotes = notes.filter(n => !n.isArchived);
        }

        // Search term filtering
        if (searchTerm) {
            const lowercasedTerm = searchTerm.toLowerCase();
            filteredNotes = filteredNotes.filter(note =>
                note.title.toLowerCase().includes(lowercasedTerm) ||
                note.content.replace(/<[^>]+>/g, '').toLowerCase().includes(lowercasedTerm)
            );
        }
        
        // Sorting
        return [...filteredNotes].sort((a, b) => {
            const aValue = a[sortBy];
            const bValue = b[sortBy];
            
            if (typeof aValue === 'string' && typeof bValue === 'string') {
                return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
            }
            if (typeof aValue === 'number' && typeof bValue === 'number') {
                return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
            }
            // Date strings
            return sortDirection === 'asc' 
                ? new Date(aValue).getTime() - new Date(bValue).getTime()
                : new Date(bValue).getTime() - new Date(aValue).getTime();
        });
    }, [notes, currentView, searchTerm, sortBy, sortDirection]);

    const handleSortChange = (newSortBy: SortBy) => {
        if (newSortBy === sortBy) {
            setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(newSortBy);
            setSortDirection('desc'); // Default to desc for new sort column
        }
    };

    const renderSortIcon = (column: SortBy) => {
        if (sortBy !== column) return <span className="w-4 h-4 ml-1 inline-block" />;
        return sortDirection === 'asc' ? <ArrowUpIcon className="w-4 h-4 ml-1" /> : <ArrowDownIcon className="w-4 h-4 ml-1" />;
    };

    const getHeaderText = () => {
        switch (currentView) {
            case 'all_notes': return 'All Notes';
            case 'favorites': return 'Favorites';
            case 'archive': return 'Archive';
            case 'folders': return 'Manage Folders';
            case 'tags': return 'Manage Tags';
            default: return 'Notes';
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
            <Sidebar 
                isOpen={isSidebarOpen} 
                setIsOpen={setIsSidebarOpen}
                currentView={currentView}
                setCurrentView={setCurrentView}
            />

            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                 <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                    <div className="flex items-center">
                        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden mr-4 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                            <MenuIcon className="w-6 h-6" />
                        </button>
                         <h1 className="text-2xl font-bold">{getHeaderText()}</h1>
                    </div>
                    <div className="flex items-center gap-4">
                       { (currentView === 'all_notes' || currentView === 'favorites' || currentView === 'archive') && (
                        <div className="relative hidden md:block">
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search notes..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                            />
                        </div>
                       )}
                        <button onClick={toggleDarkMode} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                           {isDarkMode ? <SunIcon className="w-6 h-6" /> : <MoonIcon className="w-6 h-6" />}
                        </button>
                        <ProfileDropdown user={user} />
                    </div>
                </header>

                {/* Main Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    { (currentView === 'all_notes' || currentView === 'favorites' || currentView === 'archive') && (
                        <>
                        <div className="flex justify-between items-center mb-6">
                            {/* Sorting controls */}
                            <div className="flex items-center gap-4 text-sm font-medium text-gray-500 dark:text-gray-400">
                                <span>Sort by:</span>
                                <button onClick={() => handleSortChange('title')} className={`flex items-center px-3 py-1 rounded-full transition-colors ${sortBy === 'title' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                                    Title {renderSortIcon('title')}
                                </button>
                                 <button onClick={() => handleSortChange('updatedAt')} className={`flex items-center px-3 py-1 rounded-full transition-colors ${sortBy === 'updatedAt' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                                    Last Updated {renderSortIcon('updatedAt')}
                                </button>
                                 <button onClick={() => handleSortChange('createdAt')} className={`flex items-center px-3 py-1 rounded-full transition-colors ${sortBy === 'createdAt' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                                    Created Date {renderSortIcon('createdAt')}
                                </button>
                            </div>
                        </div>

                        <NoteList 
                            notes={filteredAndSortedNotes} 
                            tags={tags}
                            onSelectNote={(note) => handleOpenEditor(note)}
                            onDeleteNote={handleDeleteNote}
                            onToggleFavorite={handleToggleFavorite}
                            onToggleArchive={handleToggleArchive}
                        />
                        </>
                    )}
                    {currentView === 'folders' && (
                        <FolderManager 
                            folders={folders} 
                            onAddFolder={handleAddFolder} 
                            onUpdateFolder={handleUpdateFolder} 
                            onDeleteFolder={handleDeleteFolder} 
                        />
                    )}
                    {currentView === 'tags' && (
                        <TagManager 
                            tags={tags} 
                            onAddTag={handleAddTag} 
                            onUpdateTag={handleUpdateTag} 
                            onDeleteTag={handleDeleteTag} 
                        />
                    )}
                </div>
            </main>

            <NoteEditor 
                isOpen={isEditorOpen}
                onClose={() => setIsEditorOpen(false)}
                onSave={handleSaveNote}
                noteToEdit={noteToEdit}
                folders={folders}
                tags={tags}
                onCreateTag={handleCreateTag}
            />

            {(currentView !== 'folders' && currentView !== 'tags') && (
                 <Fab onClick={() => handleOpenEditor(null)} />
            )}
        </div>
    );
};

export default App;
