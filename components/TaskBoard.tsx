
import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { Task, User, Status, Role } from '../types';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import { PlusIcon } from './icons';

interface TaskBoardProps {
  user: User;
}

const statusColors: Record<Status, string> = {
  [Status.ToDo]: 'border-t-sky-500',
  [Status.InProgress]: 'border-t-amber-500',
  [Status.Done]: 'border-t-green-500',
};

const TaskBoard: React.FC<TaskBoardProps> = ({ user }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [fetchedTasks, fetchedUsers] = await Promise.all([
        api.getTasks(user),
        (user.role === Role.Admin || user.role === Role.Manager) ? api.getUsers() : Promise.resolve([]),
      ]);
      setTasks(fetchedTasks);
      setAllUsers(fetchedUsers);
    } catch (err) {
      setError('Failed to fetch tasks. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenModalToCreate = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenModalToEdit = (task: Task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTaskToEdit(null);
  };

  const handleSaveTask = async (taskData: Omit<Task, 'id'> | Task) => {
    try {
      if ('id' in taskData) {
        await api.updateTask(taskData.id, taskData);
      } else {
        await api.createTask(taskData);
      }
      fetchData();
    } catch (err) {
      setError('Failed to save task.');
    } finally {
      handleCloseModal();
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, status: Status) => {
    setTasks(prevTasks => prevTasks.map(t => t.id === taskId ? {...t, status} : t));
    try {
      await api.updateTask(taskId, { status });
    } catch (err) {
      setError('Failed to update task status. Reverting changes.');
      fetchData(); // Revert optimistic update on failure
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setTasks(prevTasks => prevTasks.filter(t => t.id !== taskId));
      try {
        await api.deleteTask(taskId);
      } catch (err) {
        setError('Failed to delete task.');
        fetchData();
      }
    }
  };

  const columns = Object.values(Status).map(status => ({
    status,
    tasks: tasks.filter(task => task.status === status),
  }));

  if (isLoading) {
    return <div className="flex justify-center items-center p-8"><div className="w-10 h-10 border-4 border-dashed rounded-full animate-spin border-indigo-500"></div></div>;
  }
  
  if (error) {
    return <div className="text-center text-red-400 bg-red-900/20 p-4 rounded-lg">{error}</div>;
  }

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Task Board</h2>
        {(user.role === Role.Admin || user.role === Role.Manager) && (
          <button
            onClick={handleOpenModalToCreate}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-slate-900"
          >
            <PlusIcon className="w-5 h-5" />
            Create Task
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {columns.map(({ status, tasks: columnTasks }) => (
          <div key={status} className={`bg-slate-800 rounded-lg shadow-lg border-t-4 ${statusColors[status]}`}>
            <div className="p-4 border-b border-slate-700">
              <h3 className="font-semibold text-white">{status} <span className="ml-2 text-sm font-normal text-slate-400 bg-slate-700 px-2 py-0.5 rounded-full">{columnTasks.length}</span></h3>
            </div>
            <div className="p-4 space-y-4 h-[calc(100vh-20rem)] overflow-y-auto">
              {columnTasks.length > 0 ? (
                columnTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    user={user}
                    allUsers={allUsers}
                    onUpdateStatus={handleUpdateTaskStatus}
                    onDelete={handleDeleteTask}
                    onEdit={handleOpenModalToEdit}
                  />
                ))
              ) : (
                <div className="text-center text-slate-500 py-8">No tasks here.</div>
              )}
            </div>
          </div>
        ))}
      </div>
      {isModalOpen && (
        <TaskModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSave={handleSaveTask}
          taskToEdit={taskToEdit}
          user={user}
          allUsers={allUsers}
        />
      )}
    </>
  );
};

export default TaskBoard;
