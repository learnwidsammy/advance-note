import React from 'react';
import type { View } from '../types';
import { HomeIcon, FolderIcon, TagIcon, StarIcon, ArchiveIcon } from './Icons';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  currentView: View;
  setCurrentView: (view: View) => void;
}

const NavItem: React.FC<{ icon: React.ReactNode; label: string; isActive: boolean; onClick: () => void }> = ({ icon, label, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
        isActive
          ? 'bg-indigo-600 text-white shadow-md'
          : 'text-gray-500 hover:bg-gray-200 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200'
      }`}
    >
      {icon}
      <span className="ml-3">{label}</span>
    </button>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen, currentView, setCurrentView }) => {
  return (
    <>
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-30 transition-opacity md:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
      ></div>
      <aside
        className={`fixed top-0 left-0 h-full bg-gray-100 dark:bg-gray-800 w-64 p-4 z-40 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:relative md:translate-x-0 md:flex-shrink-0`}
      >
        <div className="flex items-center mb-8">
            <div className="p-2 bg-indigo-600 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            </div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 ml-3">Gemini Notes</h1>
        </div>
        <nav className="space-y-2">
          <NavItem
            icon={<HomeIcon className="w-5 h-5" />}
            label="All Notes"
            isActive={currentView === 'all_notes'}
            onClick={() => { setCurrentView('all_notes'); setIsOpen(false); }}
          />
           <NavItem
            icon={<StarIcon className="w-5 h-5" />}
            label="Favorites"
            isActive={currentView === 'favorites'}
            onClick={() => { setCurrentView('favorites'); setIsOpen(false); }}
          />
           <NavItem
            icon={<ArchiveIcon className="w-5 h-5" />}
            label="Archive"
            isActive={currentView === 'archive'}
            onClick={() => { setCurrentView('archive'); setIsOpen(false); }}
          />
          <NavItem
            icon={<FolderIcon className="w-5 h-5" />}
            label="Folders"
            isActive={currentView === 'folders'}
            onClick={() => { setCurrentView('folders'); setIsOpen(false); }}
          />
          <NavItem
            icon={<TagIcon className="w-5 h-5" />}
            label="Tags"
            isActive={currentView === 'tags'}
            onClick={() => { setCurrentView('tags'); setIsOpen(false); }}
          />
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;