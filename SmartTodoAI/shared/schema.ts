import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  color: text("color").notNull().default("#6B7280"),
  usageCount: integer("usage_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  categoryId: varchar("category_id").references(() => categories.id),
  priority: text("priority").notNull().default("medium"), // high, medium, low
  priorityScore: integer("priority_score").notNull().default(0), // AI-generated score
  status: text("status").notNull().default("pending"), // pending, in_progress, completed
  deadline: timestamp("deadline"),
  estimatedDuration: integer("estimated_duration"), // in minutes
  aiEnhanced: boolean("ai_enhanced").notNull().default(false),
  aiSuggestions: jsonb("ai_suggestions"), // Store AI suggestions as JSON
  progress: integer("progress").notNull().default(0), // 0-100
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const contextEntries = pgTable("context_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  content: text("content").notNull(),
  sourceType: text("source_type").notNull(), // email, message, note, whatsapp
  processedInsights: jsonb("processed_insights"), // AI-processed insights
  sentiment: text("sentiment"), // positive, negative, neutral
  keywords: text("keywords").array(), // extracted keywords
  priority: integer("priority").notNull().default(0), // importance score
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Relations
export const tasksRelations = relations(tasks, ({ one }) => ({
  category: one(categories, {
    fields: [tasks.categoryId],
    references: [categories.id],
  }),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  tasks: many(tasks),
}));

// Zod schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
  createdAt: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertContextEntrySchema = createInsertSchema(contextEntries).omit({
  id: true,
  createdAt: true,
});

export const updateTaskSchema = insertTaskSchema.partial();

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categories.$inferSelect;

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;
export type TaskWithCategory = Task & { category?: Category };

export type InsertContextEntry = z.infer<typeof insertContextEntrySchema>;
export type ContextEntry = typeof contextEntries.$inferSelect;

export type UpdateTask = z.infer<typeof updateTaskSchema>;
