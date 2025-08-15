import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface TaskAnalysis {
  priority: "high" | "medium" | "low";
  priorityScore: number;
  estimatedDuration: number; // in minutes
  suggestedDeadline: string;
  category: string;
  aiSuggestions: string[];
  enhancedDescription?: string;
}

export interface ContextInsights {
  sentiment: "positive" | "negative" | "neutral";
  keywords: string[];
  priority: number; // 0-10
  actionItems: string[];
  relevantTasks: string[];
}

export async function analyzeTaskWithAI(
  title: string, 
  description?: string,
  contextEntries?: any[]
): Promise<TaskAnalysis> {
  try {
    const contextText = contextEntries 
      ? contextEntries.map(c => c.content).join('\n') 
      : '';

    const prompt = `
      Analyze this task and provide intelligent suggestions:
      
      Title: ${title}
      Description: ${description || 'No description provided'}
      
      Recent context (messages/emails/notes):
      ${contextText}
      
      Please analyze and respond with JSON in this exact format:
      {
        "priority": "high|medium|low",
        "priorityScore": 0-100,
        "estimatedDuration": minutes,
        "suggestedDeadline": "relative time like 'tomorrow 2:00 PM' or 'next week'",
        "category": "Work|Personal|Health|Learning|Other",
        "aiSuggestions": ["suggestion1", "suggestion2", "suggestion3"],
        "enhancedDescription": "improved description with context"
      }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a productivity expert that analyzes tasks and provides intelligent prioritization and enhancement suggestions based on context."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const analysis = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      priority: analysis.priority || 'medium',
      priorityScore: analysis.priorityScore || 50,
      estimatedDuration: analysis.estimatedDuration || 60,
      suggestedDeadline: analysis.suggestedDeadline || 'No suggestion',
      category: analysis.category || 'Other',
      aiSuggestions: analysis.aiSuggestions || [],
      enhancedDescription: analysis.enhancedDescription,
    };
  } catch (error) {
    console.error('AI task analysis failed:', error);
    // Return default analysis if AI fails
    return {
      priority: 'medium',
      priorityScore: 50,
      estimatedDuration: 60,
      suggestedDeadline: 'No AI suggestion available',
      category: 'Other',
      aiSuggestions: ['AI analysis temporarily unavailable'],
    };
  }
}

export async function analyzeContext(content: string, sourceType: string): Promise<ContextInsights> {
  try {
    const prompt = `
      Analyze this ${sourceType} content and extract insights:
      
      Content: ${content}
      
      Please analyze and respond with JSON in this exact format:
      {
        "sentiment": "positive|negative|neutral",
        "keywords": ["keyword1", "keyword2", "keyword3"],
        "priority": 0-10,
        "actionItems": ["action1", "action2"],
        "relevantTasks": ["task area 1", "task area 2"]
      }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert at analyzing messages, emails, and notes to extract actionable insights and identify task-relevant information."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.5,
    });

    const insights = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      sentiment: insights.sentiment || 'neutral',
      keywords: insights.keywords || [],
      priority: insights.priority || 5,
      actionItems: insights.actionItems || [],
      relevantTasks: insights.relevantTasks || [],
    };
  } catch (error) {
    console.error('Context analysis failed:', error);
    return {
      sentiment: 'neutral',
      keywords: [],
      priority: 5,
      actionItems: [],
      relevantTasks: [],
    };
  }
}

export async function generateDailyInsights(
  tasks: any[],
  contextEntries: any[]
): Promise<{
  greeting: string;
  mainInsight: string;
  recommendations: string[];
  priorityTasks: string[];
}> {
  try {
    const tasksText = tasks
      .slice(0, 10)
      .map(t => `${t.title} (${t.priority} priority, due: ${t.deadline || 'no deadline'})`)
      .join('\n');
    
    const contextText = contextEntries
      .slice(0, 5)
      .map(c => `${c.sourceType}: ${c.content.substring(0, 200)}`)
      .join('\n');

    const prompt = `
      Generate daily productivity insights based on:
      
      Current Tasks:
      ${tasksText}
      
      Recent Context:
      ${contextText}
      
      Please provide insights in JSON format:
      {
        "greeting": "personalized greeting",
        "mainInsight": "key insight about today's priorities",
        "recommendations": ["rec1", "rec2", "rec3"],
        "priorityTasks": ["task1", "task2"]
      }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a productivity coach that provides daily insights and recommendations based on tasks and context."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  } catch (error) {
    console.error('Daily insights generation failed:', error);
    return {
      greeting: "Good morning! Let's make today productive.",
      mainInsight: "Focus on your high-priority tasks first for maximum impact.",
      recommendations: ["Start with your most important task", "Take breaks between focused work sessions"],
      priorityTasks: ["Check your task list for today's priorities"],
    };
  }
}
