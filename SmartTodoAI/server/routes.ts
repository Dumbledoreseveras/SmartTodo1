import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTaskSchema, insertCategorySchema, insertContextEntrySchema, updateTaskSchema } from "@shared/schema";
import { analyzeTaskWithAI, analyzeContext, generateDailyInsights } from "./services/openai";

export async function registerRoutes(app: Express): Promise<Server> {
  // Tasks endpoints
  app.get("/api/tasks", async (req, res) => {
    try {
      const { status, priority, categoryId, search } = req.query;
      const tasks = await storage.getTasks({
        status: status as string,
        priority: priority as string,
        categoryId: categoryId as string,
        search: search as string,
      });
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tasks", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.get("/api/tasks/:id", async (req, res) => {
    try {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch task", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const taskData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(taskData);
      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ message: "Invalid task data", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.post("/api/tasks/analyze", async (req, res) => {
    try {
      const { title, description } = req.body;
      
      if (!title) {
        return res.status(400).json({ message: "Title is required" });
      }

      // Get recent context for better analysis
      const contextEntries = await storage.getContextEntries();
      const recentContext = contextEntries.slice(0, 5);

      const analysis = await analyzeTaskWithAI(title, description, recentContext);
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ message: "AI analysis failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const taskData = updateTaskSchema.parse(req.body);
      const task = await storage.updateTask(req.params.id, taskData);
      
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      res.json(task);
    } catch (error) {
      res.status(400).json({ message: "Invalid task data", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTask(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json({ message: "Task deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete task", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Categories endpoints
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.post("/api/categories", async (req, res) => {
    try {
      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.status(201).json(category);
    } catch (error) {
      res.status(400).json({ message: "Invalid category data", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Context entries endpoints
  app.get("/api/context", async (req, res) => {
    try {
      const entries = await storage.getContextEntries();
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch context entries", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.post("/api/context", async (req, res) => {
    try {
      const entryData = insertContextEntrySchema.parse(req.body);
      
      // Analyze context with AI
      const insights = await analyzeContext(entryData.content, entryData.sourceType);
      
      const entry = await storage.createContextEntry({
        ...entryData,
        processedInsights: insights,
        sentiment: insights.sentiment,
        keywords: insights.keywords,
        priority: insights.priority,
      });
      
      res.status(201).json(entry);
    } catch (error) {
      res.status(400).json({ message: "Invalid context data", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Dashboard insights
  app.get("/api/insights", async (req, res) => {
    try {
      const tasks = await storage.getTasks();
      const contextEntries = await storage.getContextEntries();
      
      const insights = await generateDailyInsights(tasks, contextEntries);
      res.json(insights);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate insights", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Stats endpoint
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getTaskStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
