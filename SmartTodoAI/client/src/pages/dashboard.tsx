import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Wand2, MessageSquare, Brain, Lightbulb } from "lucide-react";
import Navigation from "@/components/Navigation";
import FilterSidebar from "@/components/FilterSidebar";
import TaskCard from "@/components/TaskCard";
import TaskModal from "@/components/TaskModal";
import ContextModal from "@/components/ContextModal";
import { api } from "@/lib/api";

export default function Dashboard() {
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [contextModalOpen, setContextModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [quickTaskTitle, setQuickTaskTitle] = useState("");
  const [filters, setFilters] = useState({
    status: ['pending'],
    priority: [],
    categoryId: [],
  });
  const [searchQuery, setSearchQuery] = useState("");

  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ["/api/tasks", filters, searchQuery],
    queryFn: () => api.getTasks({
      status: filters.status.join(','),
      priority: filters.priority.join(','),
      categoryId: filters.categoryId.join(','),
      search: searchQuery,
    }),
  });

  const { data: insights } = useQuery({
    queryKey: ["/api/insights"],
    queryFn: api.getInsights,
  });

  const filteredTasks = useMemo(() => {
    return tasks.filter((task: any) => {
      if (searchQuery) {
        return task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
               task.description?.toLowerCase().includes(searchQuery.toLowerCase());
      }
      return true;
    });
  }, [tasks, searchQuery]);

  const handleEditTask = (task: any) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleCloseTaskModal = () => {
    setTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleQuickAdd = () => {
    if (!quickTaskTitle.trim()) return;
    
    setEditingTask(null);
    setTaskModalOpen(true);
    // The modal will handle the quick task title
  };

  return (
    <>
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                Good morning!
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                {insights?.greeting || "Let's make today productive with AI-powered task management."}
              </p>
            </div>
            <Button
              onClick={() => setTaskModalOpen(true)}
              className="mt-4 sm:mt-0 bg-primary text-white hover:bg-primary/90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Smart Task
            </Button>
          </div>

          {/* AI Insights Panel */}
          {insights && (
            <div className="ai-gradient rounded-xl p-6 mb-6">
              <div className="flex items-start space-x-4">
                <div className="bg-secondary/20 rounded-full p-2">
                  <Lightbulb className="w-6 h-6 text-secondary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    AI Insights
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300 mb-3">
                    {insights.mainInsight || "Focus on high-priority tasks for maximum productivity."}
                  </p>
                  {insights.recommendations && insights.recommendations.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {insights.recommendations.slice(0, 3).map((rec: string, index: number) => (
                        <span
                          key={index}
                          className="bg-secondary/10 text-secondary px-3 py-1 rounded-full text-sm font-medium"
                        >
                          {rec}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filter Sidebar */}
          <div className="lg:col-span-1">
            <FilterSidebar
              filters={filters}
              onFilterChange={setFilters}
            />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Search and Quick Add */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search tasks or add a new one (AI will help optimize)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    className="bg-secondary/10 text-secondary hover:bg-secondary/20"
                    title="AI Quick Analysis"
                  >
                    <Wand2 className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={handleQuickAdd}
                    className="bg-primary text-white hover:bg-primary/90"
                  >
                    Add Task
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Task List */}
            <div className="space-y-4">
              {tasksLoading ? (
                <div className="text-center py-8">
                  <div className="inline-flex items-center space-x-2 text-slate-500">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    <span>Loading tasks...</span>
                  </div>
                </div>
              ) : filteredTasks.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Brain className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                      No tasks found
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 mb-4">
                      {searchQuery 
                        ? "No tasks match your search criteria." 
                        : "Create your first AI-powered task to get started!"
                      }
                    </p>
                    <Button onClick={() => setTaskModalOpen(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Task
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                filteredTasks.map((task: any) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={handleEditTask}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Context Button */}
      <Button
        onClick={() => setContextModalOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-full p-4 shadow-lg"
        size="icon"
        title="Add Daily Context"
      >
        <MessageSquare className="w-6 h-6" />
      </Button>

      {/* Modals */}
      <TaskModal
        open={taskModalOpen}
        onOpenChange={handleCloseTaskModal}
        task={editingTask}
      />
      
      <ContextModal
        open={contextModalOpen}
        onOpenChange={setContextModalOpen}
      />
    </>
  );
}
