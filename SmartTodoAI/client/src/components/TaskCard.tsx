import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Calendar, Clock, Tag, Edit, Trash2, Brain, Lightbulb } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: any;
  onEdit: (task: any) => void;
}

export default function TaskCard({ task, onEdit }: TaskCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({ title: "Task updated successfully" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to update task", 
        description: error.message,
        variant: "destructive"
      });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (id: string) => api.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({ title: "Task deleted successfully" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to delete task", 
        description: error.message,
        variant: "destructive"
      });
    },
  });

  const handleStatusChange = (completed: boolean) => {
    updateTaskMutation.mutate({
      id: task.id,
      data: { status: completed ? 'completed' : 'pending' }
    });
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTaskMutation.mutate(task.id);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      default: return 'priority-low';
    }
  };

  const formatDeadline = (deadline: string) => {
    if (!deadline) return 'No deadline';
    const date = new Date(deadline);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays === -1) return 'Yesterday';
    if (diffDays > 0) return `${diffDays} days left`;
    return `${Math.abs(diffDays)} days overdue`;
  };

  const formatDuration = (minutes: number) => {
    if (!minutes) return 'Not estimated';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  const isCompleted = task.status === 'completed';

  return (
    <Card className={cn(
      "hover:shadow-md transition-all duration-200",
      isCompleted && "task-completed"
    )}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start space-x-4 flex-1">
            <Checkbox
              checked={isCompleted}
              onCheckedChange={handleStatusChange}
              className="mt-1"
            />
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2 flex-wrap gap-2">
                <h3 className={cn(
                  "text-lg font-semibold text-slate-900 dark:text-white task-title",
                  isCompleted && "line-through text-slate-500"
                )}>
                  {task.title}
                </h3>
                <Badge className={getPriorityColor(task.priority)}>
                  {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
                </Badge>
                {task.aiEnhanced && (
                  <Badge variant="secondary" className="bg-secondary/10 text-secondary">
                    <Brain className="w-3 h-3 mr-1" />
                    AI Enhanced
                  </Badge>
                )}
              </div>
              
              {task.description && (
                <p className={cn(
                  "text-slate-600 dark:text-slate-400 mb-3 task-description",
                  isCompleted && "line-through"
                )}>
                  {task.description}
                </p>
              )}
              
              <div className="flex items-center space-x-4 text-sm text-slate-500 dark:text-slate-400 flex-wrap gap-2">
                {task.deadline && (
                  <span className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    {formatDeadline(task.deadline)}
                  </span>
                )}
                {task.estimatedDuration && (
                  <span className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {formatDuration(task.estimatedDuration)}
                  </span>
                )}
                {task.category && (
                  <span className="flex items-center">
                    <Tag className="w-4 h-4 mr-1" />
                    {task.category.name}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(task)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <Edit className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              className="text-slate-400 hover:text-red-500"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* AI Suggestions */}
        {task.aiSuggestions && task.aiSuggestions.length > 0 && (
          <div className="ai-gradient rounded-lg p-4 mt-4">
            <div className="flex items-start space-x-3">
              <Lightbulb className="w-5 h-5 text-secondary mt-0.5" />
              <div className="flex-1">
                <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-1">
                  AI Suggestions
                </h4>
                <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-1">
                  {task.aiSuggestions.map((suggestion: string, index: number) => (
                    <li key={index}>• {suggestion}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Progress Bar for ongoing tasks */}
        {!isCompleted && task.progress > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400 mb-1">
              <span>Progress</span>
              <span>{task.progress}%</span>
            </div>
            <Progress value={task.progress} className="h-2" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
