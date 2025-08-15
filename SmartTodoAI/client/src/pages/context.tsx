import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { MessageSquare, Mail, FileText, Phone, Brain, Plus, Search, Filter } from "lucide-react";
import Navigation from "@/components/Navigation";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";

export default function Context() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceTypeFilter, setSourceTypeFilter] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
    defaultValues: {
      content: '',
      sourceType: 'message',
    }
  });

  const { data: contextEntries = [], isLoading } = useQuery({
    queryKey: ["/api/context"],
    queryFn: api.getContextEntries,
  });

  const createContextMutation = useMutation({
    mutationFn: api.createContextEntry,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/context"] });
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
      toast({ title: "Context added successfully", description: "AI is processing your input for insights." });
      reset();
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to add context", 
        description: error.message,
        variant: "destructive"
      });
    },
  });

  const onSubmit = (data: any) => {
    createContextMutation.mutate(data);
  };

  const getSourceIcon = (sourceType: string) => {
    switch (sourceType) {
      case 'email': return Mail;
      case 'message': return MessageSquare;
      case 'whatsapp': return Phone;
      case 'note': return FileText;
      default: return MessageSquare;
    }
  };

  const getSourceColor = (sourceType: string) => {
    switch (sourceType) {
      case 'email': return 'text-blue-600 bg-blue-50';
      case 'message': return 'text-green-600 bg-green-50';
      case 'whatsapp': return 'text-green-500 bg-green-50';
      case 'note': return 'text-orange-600 bg-orange-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-success/10 text-success';
      case 'negative': return 'bg-danger/10 text-danger';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const filteredEntries = contextEntries.filter((entry: any) => {
    const matchesSearch = searchQuery === '' || 
      entry.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (entry.keywords && entry.keywords.some((keyword: string) => 
        keyword.toLowerCase().includes(searchQuery.toLowerCase())
      ));
    
    const matchesType = sourceTypeFilter === 'all' || entry.sourceType === sourceTypeFilter;
    
    return matchesSearch && matchesType;
  });

  return (
    <>
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Daily Context
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            Add your daily context from messages, emails, and notes. AI will analyze them to improve task prioritization.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Context Input Form */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Plus className="w-5 h-5" />
                  <span>Add Context</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <Label>Source Type</Label>
                    <Select value={watch('sourceType')} onValueChange={(value) => setValue('sourceType', value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select source type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="message">Message</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="whatsapp">WhatsApp</SelectItem>
                        <SelectItem value="note">Personal Note</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="content">Content</Label>
                    <Textarea
                      id="content"
                      {...register('content', { 
                        required: 'Content is required', 
                        minLength: { value: 10, message: 'Content must be at least 10 characters' } 
                      })}
                      placeholder="Paste your message, email content, or notes here..."
                      rows={6}
                      className="mt-1"
                    />
                    {errors.content && (
                      <p className="text-sm text-destructive mt-1">{errors.content.message}</p>
                    )}
                  </div>

                  <div className="ai-gradient rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Brain className="w-4 h-4 text-secondary" />
                      <h4 className="text-sm font-medium">AI Processing</h4>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      AI will analyze for sentiment, keywords, action items, and task relevance.
                    </p>
                  </div>

                  <Button
                    type="submit"
                    disabled={createContextMutation.isPending}
                    className="w-full"
                  >
                    {createContextMutation.isPending ? "Processing..." : "Add Context"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Context History */}
          <div className="lg:col-span-2">
            {/* Filters */}
            <div className="mb-6 flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search context entries..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={sourceTypeFilter} onValueChange={setSourceTypeFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="message">Messages</SelectItem>
                  <SelectItem value="email">Emails</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="note">Notes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Context Entries */}
            <div className="space-y-4">
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="inline-flex items-center space-x-2 text-slate-500">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    <span>Loading context entries...</span>
                  </div>
                </div>
              ) : filteredEntries.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <MessageSquare className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                      No context entries found
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400">
                      {searchQuery 
                        ? "No entries match your search criteria." 
                        : "Add your first context entry to get AI-powered insights!"
                      }
                    </p>
                  </CardContent>
                </Card>
              ) : (
                filteredEntries.map((entry: any) => {
                  const SourceIcon = getSourceIcon(entry.sourceType);
                  return (
                    <Card key={entry.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start space-x-4">
                          <div className={`p-2 rounded-full ${getSourceColor(entry.sourceType).split(' ')[1]}`}>
                            <SourceIcon className={`w-5 h-5 ${getSourceColor(entry.sourceType).split(' ')[0]}`} />
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <Badge variant="outline" className="capitalize">
                                {entry.sourceType}
                              </Badge>
                              
                              {entry.sentiment && (
                                <Badge className={getSentimentColor(entry.sentiment)}>
                                  {entry.sentiment}
                                </Badge>
                              )}
                              
                              {entry.priority && entry.priority > 7 && (
                                <Badge className="bg-warning/10 text-warning">
                                  High Priority
                                </Badge>
                              )}
                              
                              <span className="text-sm text-slate-500">
                                {new Date(entry.createdAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                            
                            <p className="text-slate-700 dark:text-slate-300 mb-4">
                              {entry.content}
                            </p>
                            
                            {/* Keywords */}
                            {entry.keywords && entry.keywords.length > 0 && (
                              <div className="mb-3">
                                <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-2">
                                  Keywords:
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {entry.keywords.map((keyword: string, index: number) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                      {keyword}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            {/* Action Items */}
                            {entry.processedInsights?.actionItems && entry.processedInsights.actionItems.length > 0 && (
                              <div className="mb-3">
                                <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-2">
                                  Action Items:
                                </h4>
                                <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                                  {entry.processedInsights.actionItems.map((item: string, index: number) => (
                                    <li key={index} className="flex items-start">
                                      <span className="w-1 h-1 bg-secondary rounded-full mt-2 mr-2 flex-shrink-0"></span>
                                      {item}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            
                            {/* Relevant Tasks */}
                            {entry.processedInsights?.relevantTasks && entry.processedInsights.relevantTasks.length > 0 && (
                              <div>
                                <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-2">
                                  Relevant Task Areas:
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {entry.processedInsights.relevantTasks.map((task: string, index: number) => (
                                    <Badge key={index} variant="outline" className="text-xs border-primary/20 text-primary">
                                      {task}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
