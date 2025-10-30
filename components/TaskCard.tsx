
import React, { useState } from 'react';
import { Task, User, Status, Role } from '../types';
import { EditIcon, TrashIcon, ChevronDownIcon } from './icons';

interface TaskCardProps {
  task: Task;
  user: User;
  allUsers: User[];
  onUpdateStatus: (taskId: string, status: Status) => void;
  onDelete: (taskId: string) => void;
  onEdit: (task: Task) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, user, allUsers, onUpdateStatus, onDelete, onEdit }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const assignee = allUsers.find(u => u.id === task.assigneeId);
  const canModify = user.role === Role.Admin || user.role === Role.Manager || user.id === task.assigneeId;

  const dueDate = new Date(task.dueDate);
  const today = new Date();
  today.setHours(0,0,0,0);
  const isOverdue = dueDate < today;

  return (
    <div className="bg-slate-700/50 rounded-lg p-4 shadow-md border border-slate-600 hover:border-slate-500 transition-all relative">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-bold text-white pr-10">{task.title}</h4>
        {canModify && (
            <div className="absolute top-3 right-3">
                <div className="relative inline-block text-left">
                    <div>
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} type="button" className="inline-flex justify-center w-full rounded-md border border-slate-600 shadow-sm px-2 py-1 bg-slate-700 text-sm font-medium text-slate-300 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-indigo-500" id="options-menu" aria-haspopup="true" aria-expanded="true">
                            Actions
                            <ChevronDownIcon className="-mr-1 ml-2 h-5 w-5" />
                        </button>
                    </div>

                    {isMenuOpen && (
                        <div className="origin-top-right absolute right-0 mt-2 w-40 rounded-md shadow-lg bg-slate-800 ring-1 ring-black ring-opacity-5 z-10">
                            <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                                <button onClick={() => { onEdit(task); setIsMenuOpen(false); }} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white" role="menuitem">
                                    <EditIcon /> Edit
                                </button>
                                <button onClick={() => { onDelete(task.id); setIsMenuOpen(false); }} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-slate-700 hover:text-red-300" role="menuitem">
                                    <TrashIcon /> Delete
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )}
      </div>

      <p className="text-sm text-slate-400 mb-4">{task.description}</p>
      
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-300">Status:</span>
            <select
                value={task.status}
                onChange={(e) => onUpdateStatus(task.id, e.target.value as Status)}
                disabled={!canModify}
                className="bg-slate-600 border border-slate-500 text-white text-xs rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {Object.values(Status).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
        </div>

        <div className="text-right">
            <span className={`px-2 py-1 text-xs rounded-md ${isOverdue ? 'bg-red-900/70 text-red-300' : 'bg-slate-600 text-slate-300'}`}>
                {new Date(task.dueDate + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}
            </span>
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-slate-600 flex items-center gap-2">
        <span className="text-xs text-slate-400">Assigned to:</span>
        {assignee ? (
            <div className="flex items-center gap-2">
                <img className="h-6 w-6 rounded-full" src={`https://i.pravatar.cc/40?u=${assignee.id}`} alt={assignee.name} />
                <span className="text-sm font-medium text-slate-200">{assignee.name}</span>
            </div>
        ) : (
            <span className="text-sm italic text-slate-500">Unassigned</span>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
