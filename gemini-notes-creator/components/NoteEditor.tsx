import React, { useState, useEffect, useRef } from 'react';
import ReactQuill from 'react-quill';
import type { Note, Folder, Tag } from '../types';
import { XIcon, MagicWandIcon, SparklesIcon, ArrowsPointingOutIcon, ArrowsPointingInIcon } from './Icons';
import { summarizeNote, reformatText } from '../services/geminiService';

interface NoteEditorProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (note: Note) => void;
    noteToEdit: Note | null;
    folders: Folder[];
    tags: Tag[];
    onCreateTag: (tagName: string) => Tag;
}

const NoteEditor: React.FC<NoteEditorProps> = ({ isOpen, onClose, onSave, noteToEdit, folders, tags, onCreateTag }) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
    const [tagInputValue, setTagInputValue] = useState('');
    const [tagSuggestions, setTagSuggestions] = useState<Tag[]>([]);
    const [highlightedSuggestionIndex, setHighlightedSuggestionIndex] = useState(-1);
    const [selectedColor, setSelectedColor] = useState('bg-white dark:bg-gray-800');
    const [isSummarizing, setIsSummarizing] = useState(false);
    const [isReformatting, setIsReformatting] = useState(false);
    const [selectionRange, setSelectionRange] = useState<ReactQuill.Range | null>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const quillRef = useRef<ReactQuill>(null);

    const colors = [
        'bg-white dark:bg-gray-700/40',
        'bg-red-100 dark:bg-red-900/40',
        'bg-amber-100 dark:bg-amber-900/40',
        'bg-green-100 dark:bg-green-900/40',
        'bg-blue-100 dark:bg-blue-900/40',
        'bg-indigo-100 dark:bg-indigo-900/40',
        'bg-purple-100 dark:bg-purple-900/40',
        'bg-pink-100 dark:bg-pink-900/40',
    ];

    const modules = {
        toolbar: [
            [{ 'header': [1, 2, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{'color': []}, {'background': []}],
            [{'list': 'ordered'}, {'list': 'bullet'}, { 'indent': '-1' }, { 'indent': '+1' }],
            ['link', 'image'],
            ['clean']
        ],
    };

    const formats = [
        'header',
        'bold', 'italic', 'underline', 'strike',
        'color', 'background',
        'list', 'bullet', 'indent',
        'link', 'image'
    ];


    useEffect(() => {
        if (isOpen) {
            if (noteToEdit) {
                setTitle(noteToEdit.title);
                setContent(noteToEdit.content);
                setSelectedFolderId(noteToEdit.folderId);
                setSelectedTagIds(noteToEdit.tagIds);
                setSelectedColor(noteToEdit.color);
            } else {
                // Reset for new note
                setTitle('');
                setContent('');
                setSelectedFolderId(null);
                setSelectedTagIds([]);
                setSelectedColor(colors[0]);
            }
            setTagInputValue('');
            setTagSuggestions([]);
            setHighlightedSuggestionIndex(-1);
            setIsFullscreen(false); // Reset fullscreen on open
        }
    }, [isOpen, noteToEdit]);

    const handleTagToggle = (tagId: string) => {
        setSelectedTagIds(prev =>
            prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
        );
    };
    
    const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setTagInputValue(value);
        setHighlightedSuggestionIndex(-1); // Reset on new input
        if (value.trim()) {
            const filtered = tags.filter(tag =>
                tag.name.toLowerCase().includes(value.toLowerCase()) && !selectedTagIds.includes(tag.id)
            );
            setTagSuggestions(filtered);
        } else {
            setTagSuggestions([]);
        }
    };
    
    const handleSelectSuggestion = (tag: Tag) => {
        handleTagToggle(tag.id);
        setTagInputValue('');
        setTagSuggestions([]);
        setHighlightedSuggestionIndex(-1);
    };

    const handleCreateAndSelectTag = () => {
        if (tagInputValue.trim()) {
            const existingTag = tags.find(t => t.name.toLowerCase() === tagInputValue.trim().toLowerCase());
            if (existingTag) {
                if (!selectedTagIds.includes(existingTag.id)) {
                    setSelectedTagIds([...selectedTagIds, existingTag.id]);
                }
            } else {
                const newTag = onCreateTag(tagInputValue.trim());
                setSelectedTagIds([...selectedTagIds, newTag.id]);
            }
            setTagInputValue('');
            setTagSuggestions([]);
            setHighlightedSuggestionIndex(-1);
        }
    };

    const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (highlightedSuggestionIndex > -1 && tagSuggestions[highlightedSuggestionIndex]) {
                handleSelectSuggestion(tagSuggestions[highlightedSuggestionIndex]);
            } else {
                handleCreateAndSelectTag();
            }
        } else if (tagSuggestions.length > 0) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setHighlightedSuggestionIndex(prev => (prev + 1) % tagSuggestions.length);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setHighlightedSuggestionIndex(prev => (prev - 1 + tagSuggestions.length) % tagSuggestions.length);
            } else if (e.key === 'Escape') {
                e.preventDefault();
                setTagSuggestions([]);
            }
        }
    };

    const handleSave = () => {
        if (!title.trim()) {
            alert('Title is required.');
            return;
        }

        const now = new Date().toISOString();

        const noteToSave: Note = {
            id: noteToEdit?.id || `note_${Date.now()}`,
            title: title.trim(),
            content,
            folderId: selectedFolderId,
            tagIds: selectedTagIds,
            createdAt: noteToEdit?.createdAt || now,
            updatedAt: now,
            color: selectedColor,
            isFavorite: noteToEdit?.isFavorite || false,
            isArchived: noteToEdit?.isArchived || false,
        };

        onSave(noteToSave);
        onClose();
    };
    
    const createSnippet = (html: string) => {
        if (typeof DOMParser === 'undefined') return html;
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return doc.body.textContent || "";
    };

    const handleSummarize = async () => {
        const plainTextContent = createSnippet(content);
        if (!plainTextContent.trim()) return;
        setIsSummarizing(true);
        try {
            const result = await summarizeNote(plainTextContent);
            if (result) {
                setTitle(result.title);
            }
        } catch (error) {
            console.error("Summarization failed", error);
        } finally {
            setIsSummarizing(false);
        }
    };

    const handleImproveSelection = async () => {
        const editor = quillRef.current?.getEditor();
        if (!editor || !selectionRange || selectionRange.length === 0) return;

        const selectedText = editor.getText(selectionRange.index, selectionRange.length);
        if (!selectedText.trim()) return;

        setIsReformatting(true);
        try {
            const result = await reformatText(selectedText);
            if (result) {
                editor.deleteText(selectionRange.index, selectionRange.length);
                editor.insertText(selectionRange.index, result, 'user');
            }
        } catch (error) {
            console.error("Reformatting failed", error);
        } finally {
            setIsReformatting(false);
        }
    };

    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
            <div className={`bg-white dark:bg-gray-800 flex flex-col transform transition-all duration-300 ${
                isFullscreen 
                    ? 'w-full max-w-full h-full max-h-full rounded-none' 
                    : 'rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] scale-95 animate-scale-in'
            }`} onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                        {noteToEdit ? 'Edit Note' : 'New Note'}
                    </h2>
                    <div className="flex items-center gap-2">
                        <button onClick={() => setIsFullscreen(!isFullscreen)} className="p-2 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                           {isFullscreen ? <ArrowsPointingInIcon className="w-6 h-6" /> : <ArrowsPointingOutIcon className="w-6 h-6" />}
                        </button>
                        <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                            <XIcon className="w-6 h-6" />
                        </button>
                    </div>
                </div>
                
                {/* Body */}
                <div className="flex-1 p-6 overflow-y-auto space-y-6">
                    <input
                        type="text"
                        placeholder="Note Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full text-2xl font-bold bg-transparent focus:outline-none dark:text-gray-100"
                    />

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleSummarize}
                            disabled={isSummarizing || !createSnippet(content).trim()}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-100 rounded-full hover:bg-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300 dark:hover:bg-indigo-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <SparklesIcon className="w-4 h-4" /> {isSummarizing ? 'Summarizing...' : 'Auto-title'}
                        </button>
                        <button
                             onClick={handleImproveSelection}
                             disabled={isReformatting || !selectionRange || selectionRange.length === 0}
                             className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-purple-600 bg-purple-100 rounded-full hover:bg-purple-200 dark:bg-purple-900/50 dark:text-purple-300 dark:hover:bg-purple-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <MagicWandIcon className="w-4 h-4" /> {isReformatting ? 'Improving...' : 'Improve Selection'}
                        </button>
                    </div>

                    <div className="note-editor-container">
                        <ReactQuill
                            ref={quillRef}
                            theme="snow"
                            value={content}
                            onChange={setContent}
                            onChangeSelection={setSelectionRange}
                            modules={modules}
                            formats={formats}
                            placeholder="Start writing..."
                            className="
                                [&_.ql-toolbar]:rounded-t-lg
                                [&_.ql-container]:rounded-b-lg
                                [&_.ql-editor]:min-h-[200px]
                                [&_.ql-editor]:text-gray-800 dark:[&_.ql-editor]:text-gray-200 
                                [&_.ql-toolbar]:border-gray-200 dark:[&_.ql-toolbar]:border-gray-700 
                                [&_.ql-container]:border-gray-200 dark:[&_.ql-container]:border-gray-700 
                                [&_.ql-stroke]:stroke-gray-600 dark:[&_.ql-stroke]:stroke-gray-300 
                                [&_.ql-picker-label]:text-gray-600 dark:[&_.ql-picker-label]:text-gray-300 
                                [&_.ql-snow_.ql-picker-options]:bg-white dark:[&_.ql-snow_.ql-picker-options]:bg-gray-800
                                [&_.ql-snow_.ql-picker-options_*.ql-selected]:bg-gray-200 dark:[&_.ql-snow_.ql-picker-options_*.ql-selected]:bg-gray-600"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Folder</label>
                        <select
                            value={selectedFolderId ?? ''}
                            onChange={(e) => setSelectedFolderId(e.target.value || null)}
                            className="w-full p-2 border border-gray-300 rounded-lg bg-white dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        >
                            <option value="">Uncategorized</option>
                            {folders.map(folder => (
                                <option key={folder.id} value={folder.id}>{folder.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tags</label>
                        <div className="flex flex-wrap gap-2 mb-3">
                            {tags.filter(t => selectedTagIds.includes(t.id)).map(tag => (
                                <button
                                    key={tag.id}
                                    onClick={() => handleTagToggle(tag.id)}
                                    className="px-3 py-1 text-sm font-medium rounded-full transition-colors bg-indigo-600 text-white flex items-center gap-1.5"
                                >
                                    {tag.name}
                                    <XIcon className="w-3 h-3"/>
                                </button>
                            ))}
                        </div>
                        <div className="relative">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Add a tag..."
                                    value={tagInputValue}
                                    onChange={handleTagInputChange}
                                    onKeyDown={handleTagInputKeyDown}
                                    className="flex-grow p-2 border border-gray-300 rounded-lg bg-white dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                                />
                                <button onClick={handleCreateAndSelectTag} className="px-4 py-2 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm disabled:bg-indigo-300" disabled={!tagInputValue.trim()}>
                                    Add
                                </button>
                            </div>
                             {tagSuggestions.length > 0 && (
                                <ul className="absolute z-10 w-full bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md mt-1 shadow-lg max-h-40 overflow-y-auto animate-fade-in">
                                    {tagSuggestions.map((tag, index) => (
                                        <li 
                                            key={tag.id} 
                                            onClick={() => handleSelectSuggestion(tag)}
                                            onMouseEnter={() => setHighlightedSuggestionIndex(index)}
                                            className={`px-4 py-2 cursor-pointer transition-colors ${
                                                highlightedSuggestionIndex === index 
                                                ? 'bg-indigo-100 dark:bg-indigo-800' 
                                                : 'hover:bg-indigo-100 dark:hover:bg-indigo-800'
                                            }`}
                                        >
                                            {tag.name}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                    
                    <div>
                         <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Note Color</label>
                         <div className="flex flex-wrap gap-2">
                            {colors.map(color => (
                                <button
                                    key={color}
                                    onClick={() => setSelectedColor(color)}
                                    className={`w-8 h-8 rounded-full transition-transform transform hover:scale-110 ${color.split(' ')[0]} ${selectedColor === color ? 'ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-gray-800' : ''}`}
                                    aria-label={`Set note color to ${color}`}
                                />
                            ))}
                         </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 bg-transparent rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors mr-2"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-6 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50"
                        disabled={!title.trim()}
                    >
                        Save Note
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NoteEditor;