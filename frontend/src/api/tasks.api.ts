import { api } from './client';
import type { Task } from '../types/auth.types';
import type { TaskInput } from '../schemas/auth.schemas';

export async function getTasks(): Promise<Task[]> {
  const response = await api.get<Task[]>('/tasks');
  return response.data;
}

export async function createTask(data: TaskInput): Promise<Task> {
  const response = await api.post<Task>('/tasks', data);
  return response.data;
}

export async function updateTask(
  id: number,
  data: Partial<TaskInput> & { completed?: boolean },
): Promise<Task> {
  const response = await api.patch<Task>(`/tasks/${id}`, data);
  return response.data;
}

export async function deleteTask(id: number): Promise<void> {
  await api.delete(`/tasks/${id}`);
}