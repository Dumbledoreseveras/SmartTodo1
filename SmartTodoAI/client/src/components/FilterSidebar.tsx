import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface FilterSidebarProps {
  filters: {
    status: string[];
    priority: string[];
    categoryId: string[];
  };
  onFilterChange: (filters: any) => void;
}

export default function FilterSidebar({ filters, onFilterChange }: FilterSidebarProps) {
  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: api.getCategories,
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
    queryFn: api.getStats,
  });

  const handleStatusChange = (status: string, checked: boolean) => {
    const newStatus = checked
      ? [...filters.status, status]
      : filters.status.filter(s => s !== status);
    onFilterChange({ ...filters, status: newStatus });
  };

  const handlePriorityChange = (priority: string, checked: boolean) => {
    const newPriority = checked
      ? [...filters.priority, priority]
      : filters.priority.filter(p => p !== priority);
    onFilterChange({ ...filters, priority: newPriority });
  };

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    const newCategoryId = checked
      ? [...filters.categoryId, categoryId]
      : filters.categoryId.filter(c => c !== categoryId);
    onFilterChange({ ...filters, categoryId: newCategoryId });
  };

  const priorityOptions = [
    { value: 'high', label: 'High', color: 'bg-danger', count: 4 },
    { value: 'medium', label: 'Medium', color: 'bg-warning', count: 8 },
    { value: 'low', label: 'Low', color: 'bg-slate-400', count: 3 },
  ];

  const statusOptions = [
    { value: 'pending', label: 'Pending', count: stats?.pendingTasks || 0 },
    { value: 'in_progress', label: 'In Progress', count: 3 },
    { value: 'completed', label: 'Completed', count: stats?.completedWeek || 0 },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Status
            </label>
            <div className="space-y-2">
              {statusOptions.map((status) => (
                <div key={status.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`status-${status.value}`}
                    checked={filters.status.includes(status.value)}
                    onCheckedChange={(checked) => 
                      handleStatusChange(status.value, checked as boolean)
                    }
                  />
                  <label
                    htmlFor={`status-${status.value}`}
                    className="text-sm text-slate-600 dark:text-slate-400 flex-1"
                  >
                    {status.label} ({status.count})
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Priority Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Priority
            </label>
            <div className="space-y-2">
              {priorityOptions.map((priority) => (
                <div key={priority.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`priority-${priority.value}`}
                    checked={filters.priority.includes(priority.value)}
                    onCheckedChange={(checked) => 
                      handlePriorityChange(priority.value, checked as boolean)
                    }
                  />
                  <label
                    htmlFor={`priority-${priority.value}`}
                    className="text-sm text-slate-600 dark:text-slate-400 flex-1 flex items-center"
                  >
                    <span className={`w-2 h-2 ${priority.color} rounded-full mr-2`}></span>
                    {priority.label} ({priority.count})
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Categories
            </label>
            <div className="space-y-2">
              {categories.map((category: any) => (
                <div key={category.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`category-${category.id}`}
                    checked={filters.categoryId.includes(category.id)}
                    onCheckedChange={(checked) => 
                      handleCategoryChange(category.id, checked as boolean)
                    }
                  />
                  <label
                    htmlFor={`category-${category.id}`}
                    className="text-sm text-slate-600 dark:text-slate-400"
                  >
                    {category.name} ({category.usageCount})
                  </label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Stats</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600 dark:text-slate-400">Tasks Today</span>
            <Badge variant="secondary">{stats?.tasksToday || 0}</Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600 dark:text-slate-400">Completed This Week</span>
            <Badge className="bg-success text-success-foreground">
              {stats?.completedWeek || 0}
            </Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600 dark:text-slate-400">Total Tasks</span>
            <Badge variant="outline">{stats?.totalTasks || 0}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
