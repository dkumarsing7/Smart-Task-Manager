
import React, { useState } from 'react';
import { User, Role } from '../types';
import Header from './Header';
import TaskBoard from './TaskBoard';
import UserManagement from './UserManagement';
import { ClipboardListIcon, UsersIcon } from './icons';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

type View = 'tasks' | 'users';

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [activeView, setActiveView] = useState<View>('tasks');

  const canManageUsers = user.role === Role.Admin;

  return (
    <div className="flex flex-col min-h-screen">
      <Header user={user} onLogout={onLogout} />
      <main className="flex-grow container mx-auto p-4 sm:p-6 lg:p-8">
        {canManageUsers && (
          <div className="mb-6">
            <div className="border-b border-slate-700">
              <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                <button
                  onClick={() => setActiveView('tasks')}
                  className={`${
                    activeView === 'tasks'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-500'
                  } group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                >
                  <ClipboardListIcon className="mr-2 h-5 w-5" />
                  <span>Task Board</span>
                </button>
                <button
                  onClick={() => setActiveView('users')}
                  className={`${
                    activeView === 'users'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-500'
                  } group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                >
                  <UsersIcon className="mr-2 h-5 w-5" />
                  <span>User Management</span>
                </button>
              </nav>
            </div>
          </div>
        )}

        <div className="mt-4">
          {activeView === 'tasks' && <TaskBoard user={user} />}
          {activeView === 'users' && canManageUsers && <UserManagement />}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
