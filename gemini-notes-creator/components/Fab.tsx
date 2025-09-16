
import React from 'react';
import { PlusIcon } from './Icons';

interface FabProps {
  onClick: () => void;
}

const Fab: React.FC<FabProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-8 right-8 bg-indigo-600 text-white rounded-full p-4 shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-300 transition-all duration-300 transform hover:scale-110"
      aria-label="Create new note"
    >
      <PlusIcon className="w-8 h-8" />
    </button>
  );
};

export default Fab;
