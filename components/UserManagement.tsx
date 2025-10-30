
import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { User, Role } from '../types';
import { EditIcon, TrashIcon } from './icons';

const RoleSelector: React.FC<{ user: User; onRoleChange: (userId: string, role: Role) => void }> = ({ user, onRoleChange }) => {
    return (
        <select
            value={user.role}
            onChange={(e) => onRoleChange(user.id, e.target.value as Role)}
            className="bg-slate-700 border border-slate-600 rounded-md p-1 text-sm focus:ring-indigo-500 focus:border-indigo-500"
        >
            {Object.values(Role).map(role => (
                <option key={role} value={role}>{role}</option>
            ))}
        </select>
    );
};

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const fetchedUsers = await api.getUsers();
      setUsers(fetchedUsers);
    } catch (err) {
      setError('Failed to fetch users.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId: string, role: Role) => {
    setUsers(users.map(u => u.id === userId ? { ...u, role } : u));
    try {
        await api.updateUser(userId, { role });
    } catch (err) {
        setError('Failed to update role. Reverting changes.');
        fetchUsers();
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user? This will also unassign their tasks.')) {
        const originalUsers = users;
        setUsers(users.filter(u => u.id !== userId));
        try {
            await api.deleteUser(userId);
        } catch (err) {
            setError('Failed to delete user.');
            setUsers(originalUsers);
        }
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center p-8"><div className="w-10 h-10 border-4 border-dashed rounded-full animate-spin border-indigo-500"></div></div>;
  }
  
  if (error) {
    return <div className="text-center text-red-400 bg-red-900/20 p-4 rounded-lg">{error}</div>;
  }

  return (
    <div className="bg-slate-800 rounded-lg shadow-lg overflow-hidden border border-slate-700">
      <div className="p-4 sm:p-6">
        <h2 className="text-2xl font-bold text-white">User Management</h2>
        <p className="text-sm text-slate-400 mt-1">View, edit roles, or remove users from the system.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-700">
          <thead className="bg-slate-900/50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Email</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Role</th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-300 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-slate-800 divide-y divide-slate-700">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-slate-700/50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <img className="h-10 w-10 rounded-full" src={`https://i.pravatar.cc/80?u=${user.id}`} alt="" />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-white">{user.name}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{user.email}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    <RoleSelector user={user} onRoleChange={handleRoleChange} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end space-x-4">
                    <button onClick={() => handleDeleteUser(user.id)} className="text-red-400 hover:text-red-300 transition-colors p-1 rounded-full hover:bg-red-900/50">
                        <TrashIcon className="w-5 h-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;
