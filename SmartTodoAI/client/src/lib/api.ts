import { apiRequest } from "./queryClient";

export const api = {
  // Tasks
  getTasks: (params?: Record<string, string>) => {
    const searchParams = params ? `?${new URLSearchParams(params).toString()}` : '';
    return fetch(`/api/tasks${searchParams}`).then(res => res.json());
  },

  getTask: (id: string) => 
    fetch(`/api/tasks/${id}`).then(res => res.json()),

  createTask: (task: any) =>
    apiRequest('POST', '/api/tasks', task).then(res => res.json()),

  updateTask: (id: string, task: any) =>
    apiRequest('PATCH', `/api/tasks/${id}`, task).then(res => res.json()),

  deleteTask: (id: string) =>
    apiRequest('DELETE', `/api/tasks/${id}`).then(res => res.json()),

  analyzeTask: (data: { title: string; description?: string }) =>
    apiRequest('POST', '/api/tasks/analyze', data).then(res => res.json()),

  // Categories
  getCategories: () =>
    fetch('/api/categories').then(res => res.json()),

  createCategory: (category: any) =>
    apiRequest('POST', '/api/categories', category).then(res => res.json()),

  // Context
  getContextEntries: () =>
    fetch('/api/context').then(res => res.json()),

  createContextEntry: (entry: any) =>
    apiRequest('POST', '/api/context', entry).then(res => res.json()),

  // Insights & Stats
  getInsights: () =>
    fetch('/api/insights').then(res => res.json()),

  getStats: () =>
    fetch('/api/stats').then(res => res.json()),
};
