import api from './api';
import type {
  Task,
  CreateTaskData,
  UpdateTaskData,
  TaskFilters,
  ApiResponse,
  TaskStats,
} from '../types';

export const taskService = {
  async getTasks(filters: TaskFilters = {}): Promise<ApiResponse<Task[]>> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== '') params.append(k, String(v));
    });
    const res = await api.get<ApiResponse<Task[]>>(`/tasks?${params}`);
    return res.data;
  },

  async getTask(id: string): Promise<Task> {
    const res = await api.get<{ data: Task }>(`/tasks/${id}`);
    return res.data.data;
  },

  async createTask(data: CreateTaskData): Promise<Task> {
    const res = await api.post<{ data: Task }>('/tasks', data);
    return res.data.data;
  },

  async updateTask(id: string, data: UpdateTaskData): Promise<Task> {
    const res = await api.patch<{ data: Task }>(`/tasks/${id}`, data);
    return res.data.data;
  },

  async deleteTask(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },

  async getStats(): Promise<TaskStats> {
    const res = await api.get<{ data: TaskStats }>('/tasks/stats');
    return res.data.data;
  },
};
