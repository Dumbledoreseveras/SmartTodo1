import { tasks, categories, contextEntries, type Task, type InsertTask, type Category, type InsertCategory, type ContextEntry, type InsertContextEntry, type TaskWithCategory, type UpdateTask } from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, or, like, sql } from "drizzle-orm";

export interface IStorage {
  // Tasks
  getTasks(filters?: {
    status?: string;
    priority?: string;
    categoryId?: string;
    search?: string;
  }): Promise<TaskWithCategory[]>;
  getTask(id: string): Promise<TaskWithCategory | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: UpdateTask): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  
  // Categories
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategoryUsage(id: string): Promise<void>;
  
  // Context Entries
  getContextEntries(): Promise<ContextEntry[]>;
  createContextEntry(entry: InsertContextEntry): Promise<ContextEntry>;
  
  // Stats
  getTaskStats(): Promise<{
    tasksToday: number;
    completedWeek: number;
    totalTasks: number;
    pendingTasks: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getTasks(filters?: {
    status?: string;
    priority?: string;
    categoryId?: string;
    search?: string;
  }): Promise<TaskWithCategory[]> {
    let query = db
      .select({
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        categoryId: tasks.categoryId,
        priority: tasks.priority,
        priorityScore: tasks.priorityScore,
        status: tasks.status,
        deadline: tasks.deadline,
        estimatedDuration: tasks.estimatedDuration,
        aiEnhanced: tasks.aiEnhanced,
        aiSuggestions: tasks.aiSuggestions,
        progress: tasks.progress,
        createdAt: tasks.createdAt,
        updatedAt: tasks.updatedAt,
        category: categories,
      })
      .from(tasks)
      .leftJoin(categories, eq(tasks.categoryId, categories.id));

    const conditions = [];

    if (filters?.status) {
      conditions.push(eq(tasks.status, filters.status));
    }
    if (filters?.priority) {
      conditions.push(eq(tasks.priority, filters.priority));
    }
    if (filters?.categoryId) {
      conditions.push(eq(tasks.categoryId, filters.categoryId));
    }
    if (filters?.search) {
      conditions.push(
        or(
          like(tasks.title, `%${filters.search}%`),
          like(tasks.description, `%${filters.search}%`)
        )
      );
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const results = await query
      .orderBy(desc(tasks.priorityScore), desc(tasks.createdAt));

    return results.map(result => ({
      ...result,
      category: result.category || undefined,
    }));
  }

  async getTask(id: string): Promise<TaskWithCategory | undefined> {
    const [result] = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        categoryId: tasks.categoryId,
        priority: tasks.priority,
        priorityScore: tasks.priorityScore,
        status: tasks.status,
        deadline: tasks.deadline,
        estimatedDuration: tasks.estimatedDuration,
        aiEnhanced: tasks.aiEnhanced,
        aiSuggestions: tasks.aiSuggestions,
        progress: tasks.progress,
        createdAt: tasks.createdAt,
        updatedAt: tasks.updatedAt,
        category: categories,
      })
      .from(tasks)
      .leftJoin(categories, eq(tasks.categoryId, categories.id))
      .where(eq(tasks.id, id));

    if (!result) return undefined;

    return {
      ...result,
      category: result.category || undefined,
    };
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db
      .insert(tasks)
      .values(task)
      .returning();
    return newTask;
  }

  async updateTask(id: string, task: UpdateTask): Promise<Task | undefined> {
    const [updatedTask] = await db
      .update(tasks)
      .set({ ...task, updatedAt: sql`NOW()` })
      .where(eq(tasks.id, id))
      .returning();
    
    return updatedTask || undefined;
  }

  async deleteTask(id: string): Promise<boolean> {
    const result = await db
      .delete(tasks)
      .where(eq(tasks.id, id));
    
    return (result.rowCount ?? 0) > 0;
  }

  async getCategories(): Promise<Category[]> {
    return await db
      .select()
      .from(categories)
      .orderBy(desc(categories.usageCount), asc(categories.name));
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db
      .insert(categories)
      .values(category)
      .returning();
    return newCategory;
  }

  async updateCategoryUsage(id: string): Promise<void> {
    await db
      .update(categories)
      .set({ usageCount: sql`${categories.usageCount} + 1` })
      .where(eq(categories.id, id));
  }

  async getContextEntries(): Promise<ContextEntry[]> {
    return await db
      .select()
      .from(contextEntries)
      .orderBy(desc(contextEntries.createdAt))
      .limit(50);
  }

  async createContextEntry(entry: InsertContextEntry): Promise<ContextEntry> {
    const [newEntry] = await db
      .insert(contextEntries)
      .values(entry)
      .returning();
    return newEntry;
  }

  async getTaskStats(): Promise<{
    tasksToday: number;
    completedWeek: number;
    totalTasks: number;
    pendingTasks: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    weekAgo.setHours(0, 0, 0, 0);

    const [todayTasks] = await db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(
        and(
          sql`DATE(${tasks.createdAt}) = DATE(${today.toISOString()})`,
          eq(tasks.status, 'pending')
        )
      );

    const [weekCompleted] = await db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(
        and(
          sql`${tasks.updatedAt} >= ${weekAgo.toISOString()}`,
          eq(tasks.status, 'completed')
        )
      );

    const [totalTasks] = await db
      .select({ count: sql<number>`count(*)` })
      .from(tasks);

    const [pendingTasks] = await db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(eq(tasks.status, 'pending'));

    return {
      tasksToday: Number(todayTasks.count) || 0,
      completedWeek: Number(weekCompleted.count) || 0,
      totalTasks: Number(totalTasks.count) || 0,
      pendingTasks: Number(pendingTasks.count) || 0,
    };
  }
}

export const storage = new DatabaseStorage();
