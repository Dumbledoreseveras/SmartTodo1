import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Wand2, Brain, Loader2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";

interface TaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: any; // For editing existing tasks
}

export default function TaskModal({ open, onOpenChange, task }: TaskModalProps) {
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
    defaultValues: {
      title: '',
      description: '',
      priority: 'medium',
      categoryId: '',
      deadline: '',
      estimatedDuration: 60,
    }
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: api.getCategories,
  });

  const createTaskMutation = useMutation({
    mutationFn: api.createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({ title: "Task created successfully" });
      onOpenChange(false);
      reset();
      setAiAnalysis(null);
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to create task", 
        description: error.message,
        variant: "destructive"
      });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({ title: "Task updated successfully" });
      onOpenChange(false);
      reset();
      setAiAnalysis(null);
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to update task", 
        description: error.message,
        variant: "destructive"
      });
    },
  });

  const analyzeTaskMutation = useMutation({
    mutationFn: api.analyzeTask,
    onSuccess: (analysis) => {
      setAiAnalysis(analysis);
      
      // Apply AI suggestions
      setValue('priority', analysis.priority);
      setValue('estimatedDuration', analysis.estimatedDuration);
      if (analysis.enhancedDescription && !watch('description')) {
        setValue('description', analysis.enhancedDescription);
      }
      
      // Find or create category
      const existingCategory = categories.find(
        (cat: any) => cat.name.toLowerCase() === analysis.category.toLowerCase()
      );
      if (existingCategory) {
        setValue('categoryId', existingCategory.id);
      }

      toast({ title: "AI analysis complete!", description: "Task has been enhanced with AI suggestions." });
    },
    onError: (error: any) => {
      toast({ 
        title: "AI analysis failed", 
        description: error.message,
        variant: "destructive"
      });
    },
  });

  // Load task data when editing
  useEffect(() => {
    if (task && open) {
      reset({
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'medium',
        categoryId: task.categoryId || '',
        deadline: task.deadline ? new Date(task.deadline).toISOString().slice(0, 16) : '',
        estimatedDuration: task.estimatedDuration || 60,
      });
      setAiAnalysis(task.aiSuggestions ? { aiSuggestions: task.aiSuggestions } : null);
    } else if (!task && open) {
      reset();
      setAiAnalysis(null);
    }
  }, [task, open, reset]);

  const handleAiAnalysis = async () => {
    const title = watch('title');
    const description = watch('description');
    
    if (!title.trim()) {
      toast({ title: "Please enter a task title first", variant: "destructive" });
      return;
    }

    setIsAnalyzing(true);
    await analyzeTaskMutation.mutateAsync({ title, description });
    setIsAnalyzing(false);
  };

  const onSubmit = (data: any) => {
    const taskData = {
      ...data,
      deadline: data.deadline ? new Date(data.deadline).toISOString() : null,
      aiEnhanced: !!aiAnalysis,
      aiSuggestions: aiAnalysis?.aiSuggestions || [],
      priorityScore: aiAnalysis?.priorityScore || 50,
    };

    if (task) {
      updateTaskMutation.mutate({ id: task.id, data: taskData });
    } else {
      createTaskMutation.mutate(taskData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {task ? 'Edit Task' : 'Create Smart Task'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Task Title */}
          <div>
            <Label htmlFor="title">Task Title</Label>
            <Input
              id="title"
              {...register('title', { required: 'Title is required' })}
              placeholder="Enter task title..."
              className="mt-1"
            />
            {errors.title && (
              <p className="text-sm text-destructive mt-1">{errors.title.message}</p>
            )}
          </div>

          {/* AI Enhancement Panel */}
          <div className="ai-gradient rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Wand2 className="w-5 h-5 text-secondary" />
              <h4 className="font-medium text-slate-900 dark:text-white">AI Enhancement</h4>
              <Button
                type="button"
                size="sm"
                onClick={handleAiAnalysis}
                disabled={isAnalyzing || !watch('title')}
                className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
              >
                {isAnalyzing ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-1" />
                ) : (
                  <Brain className="w-4 h-4 mr-1" />
                )}
                {isAnalyzing ? 'Analyzing...' : 'Enhance'}
              </Button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              AI will analyze your task and provide smart suggestions for description, priority, and deadline.
            </p>
          </div>

          {/* Task Description */}
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Describe your task in detail..."
              rows={4}
              className="mt-1"
            />
          </div>

          {/* Priority and Category Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Priority</Label>
              <Select value={watch('priority')} onValueChange={(value) => setValue('priority', value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="low">Low Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Category</Label>
              <Select value={watch('categoryId')} onValueChange={(value) => setValue('categoryId', value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category: any) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Deadline and Duration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="deadline">Deadline</Label>
              <Input
                id="deadline"
                type="datetime-local"
                {...register('deadline')}
                className="mt-1"
              />
              {aiAnalysis?.suggestedDeadline && (
                <p className="text-sm text-slate-500 mt-1">
                  AI suggests: {aiAnalysis.suggestedDeadline}
                </p>
              )}
            </div>
            
            <div>
              <Label htmlFor="estimatedDuration">Estimated Duration (minutes)</Label>
              <Input
                id="estimatedDuration"
                type="number"
                {...register('estimatedDuration', { min: 5 })}
                className="mt-1"
              />
            </div>
          </div>

          {/* AI Analysis Display */}
          {aiAnalysis && (
            <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
              <h4 className="font-medium text-slate-900 dark:text-white mb-2 flex items-center">
                <Brain className="w-4 h-4 mr-2" />
                AI Analysis
              </h4>
              <div className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
                <p><strong>Estimated Duration:</strong> {Math.floor(aiAnalysis.estimatedDuration / 60)}h {aiAnalysis.estimatedDuration % 60}m</p>
                <p><strong>Suggested Priority:</strong> {aiAnalysis.priority}</p>
                <p><strong>Priority Score:</strong> {aiAnalysis.priorityScore}/100</p>
                <p><strong>Category:</strong> {aiAnalysis.category}</p>
                
                {aiAnalysis.aiSuggestions && aiAnalysis.aiSuggestions.length > 0 && (
                  <div>
                    <strong>Suggestions:</strong>
                    <ul className="ml-4 mt-1 space-y-1">
                      {aiAnalysis.aiSuggestions.map((suggestion: string, index: number) => (
                        <li key={index}>• {suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createTaskMutation.isPending || updateTaskMutation.isPending}
            >
              {createTaskMutation.isPending || updateTaskMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              {task ? 'Update Task' : 'Create Task'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
