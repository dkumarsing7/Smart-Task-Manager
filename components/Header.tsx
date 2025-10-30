
import React from 'react';
import { User, Role } from '../types';
import { LogOutIcon } from './icons';

interface HeaderProps {
  user: User;
  onLogout: () => void;
}

const roleColors: Record<Role, string> = {
  [Role.Admin]: 'bg-red-500 text-red-50',
  [Role.Manager]: 'bg-amber-500 text-amber-50',
  [Role.User]: 'bg-sky-500 text-sky-50',
};

const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  return (
    <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <svg className="h-8 w-8 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            <h1 className="text-xl font-bold text-white tracking-tight">Smart Task Manager</h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="font-semibold text-white text-sm">{user.name}</p>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${roleColors[user.role]}`}>
                {user.role}
              </span>
            </div>
            <button
              onClick={onLogout}
              className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-white transition"
              aria-label="Logout"
            >
              <LogOutIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
