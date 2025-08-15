import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, Mail, FileText, Phone, Loader2, Brain } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";

interface ContextModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ContextModal({ open, onOpenChange }: ContextModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
    defaultValues: {
      content: '',
      sourceType: 'message',
    }
  });

  const { data: contextEntries = [] } = useQuery({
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
      onOpenChange(false);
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
      case 'email': return 'text-blue-600';
      case 'message': return 'text-green-600';
      case 'whatsapp': return 'text-green-500';
      case 'note': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-success';
      case 'negative': return 'text-danger';
      default: return 'text-slate-600';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Daily Context Input</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Form */}
          <div>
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
                    <SelectItem value="note">Note</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  {...register('content', { required: 'Content is required', minLength: { value: 10, message: 'Content must be at least 10 characters' } })}
                  placeholder="Paste your message, email content, or notes here..."
                  rows={8}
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
                  AI will analyze your context for sentiment, extract keywords, identify action items, and suggest relevant tasks.
                </p>
              </div>

              <div className="flex justify-end space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createContextMutation.isPending}
                >
                  {createContextMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : null}
                  Add Context
                </Button>
              </div>
            </form>
          </div>

          {/* Context History */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Recent Context</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {contextEntries.length === 0 ? (
                <Card>
                  <CardContent className="p-4 text-center text-slate-500">
                    No context entries yet. Add your first one!
                  </CardContent>
                </Card>
              ) : (
                contextEntries.map((entry: any) => {
                  const SourceIcon = getSourceIcon(entry.sourceType);
                  return (
                    <Card key={entry.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3">
                          <SourceIcon className={`w-5 h-5 mt-1 ${getSourceColor(entry.sourceType)}`} />
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="text-sm font-medium capitalize">
                                {entry.sourceType}
                              </span>
                              {entry.sentiment && (
                                <span className={`text-xs ${getSentimentColor(entry.sentiment)}`}>
                                  {entry.sentiment}
                                </span>
                              )}
                              <span className="text-xs text-slate-400">
                                {new Date(entry.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            
                            <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                              {entry.content.length > 150 
                                ? `${entry.content.substring(0, 150)}...` 
                                : entry.content
                              }
                            </p>
                            
                            {entry.keywords && entry.keywords.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {entry.keywords.slice(0, 3).map((keyword: string, index: number) => (
                                  <span key={index} className="text-xs bg-secondary/10 text-secondary px-2 py-1 rounded">
                                    {keyword}
                                  </span>
                                ))}
                              </div>
                            )}
                            
                            {entry.processedInsights?.actionItems && entry.processedInsights.actionItems.length > 0 && (
                              <div className="mt-2">
                                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Action Items:</p>
                                <ul className="text-xs text-slate-600 dark:text-slate-400 ml-2">
                                  {entry.processedInsights.actionItems.slice(0, 2).map((item: string, index: number) => (
                                    <li key={index}>• {item}</li>
                                  ))}
                                </ul>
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
      </DialogContent>
    </Dialog>
  );
}
