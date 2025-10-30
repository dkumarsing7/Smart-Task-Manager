
import { Role, Status, User, Task } from '../types';

let users: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@example.com', role: Role.Admin },
  { id: '2', name: 'Manager Mike', email: 'manager@example.com', role: Role.Manager },
  { id: '3', name: 'Employee Emma', email: 'user@example.com', role: Role.User },
  { id: '4', name: 'Developer Dave', email: 'dave@example.com', role: Role.User },
];

let tasks: Task[] = [
  { id: 't1', title: 'Setup project repository', description: 'Initialize git repo and push to GitHub.', status: Status.Done, assigneeId: '2', dueDate: '2024-08-01' },
  { id: 't2', title: 'Design database schema', description: 'Plan and design the MongoDB schema for all collections.', status: Status.InProgress, assigneeId: '3', dueDate: '2024-08-05' },
  { id: 't3', title: 'Develop login UI', description: 'Create the React component for the login page.', status: Status.InProgress, assigneeId: '4', dueDate: '2024-08-08' },
  { id: 't4', title: 'Implement JWT authentication', description: 'Setup token-based auth on the backend.', status: Status.ToDo, assigneeId: '2', dueDate: '2024-08-10' },
  { id: 't5', title: 'Build task board UI', description: 'Create the main Kanban-style task board.', status: Status.ToDo, assigneeId: '3', dueDate: '2024-08-12' },
  { id: 't6', title: 'User role management page', description: 'Admin-only page to manage user roles.', status: Status.ToDo, assigneeId: null, dueDate: '2024-08-15' },
];

const simulateDelay = <T,>(data: T): Promise<T> =>
  new Promise(resolve => setTimeout(() => resolve(data), 500));

export const api = {
  login: async (email: string): Promise<{ user: User; token: string }> => {
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      return simulateDelay({ user, token: `mock-jwt-token-for-${user.id}` });
    }
    throw new Error('User not found');
  },

  getUsers: async (): Promise<User[]> => {
    return simulateDelay(users);
  },
  
  updateUser: async (userId: string, updates: Partial<User>): Promise<User> => {
    users = users.map(u => u.id === userId ? { ...u, ...updates } : u);
    const updatedUser = users.find(u => u.id === userId);
    if (!updatedUser) throw new Error("User not found after update");
    return simulateDelay(updatedUser);
  },

  deleteUser: async (userId: string): Promise<{ id: string }> => {
    users = users.filter(u => u.id !== userId);
    tasks = tasks.map(t => t.assigneeId === userId ? { ...t, assigneeId: null } : t);
    return simulateDelay({ id: userId });
  },

  getTasks: async (user: User): Promise<Task[]> => {
    if (user.role === Role.Admin || user.role === Role.Manager) {
      return simulateDelay(tasks);
    }
    return simulateDelay(tasks.filter(t => t.assigneeId === user.id));
  },

  createTask: async (taskData: Omit<Task, 'id'>): Promise<Task> => {
    const newTask: Task = { ...taskData, id: `t${Date.now()}` };
    tasks.push(newTask);
    return simulateDelay(newTask);
  },
  
  updateTask: async (taskId: string, updates: Partial<Task>): Promise<Task> => {
    let updatedTask: Task | undefined;
    tasks = tasks.map(task => {
      if (task.id === taskId) {
        updatedTask = { ...task, ...updates };
        return updatedTask;
      }
      return task;
    });
    if (!updatedTask) throw new Error('Task not found');
    return simulateDelay(updatedTask);
  },

  deleteTask: async (taskId: string): Promise<{ id: string }> => {
    tasks = tasks.filter(task => task.id !== taskId);
    return simulateDelay({ id: taskId });
  },
};
