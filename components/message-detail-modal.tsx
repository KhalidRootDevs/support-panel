"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { ContactMessage } from "@/lib/mock-data";
import { getAuthenticatedUser, logAdminAction } from "@/lib/auth";
import { canPerformAction } from "@/lib/permissions";
import {
  Mail,
  MailOpen,
  CheckCircle2,
  Reply,
  Calendar,
  Globe,
  AlertTriangle,
  User,
  Send,
  X,
  Eye,
  Sparkles,
} from "lucide-react";
import { format } from "date-fns";

interface MessageDetailModalProps {
  message: ContactMessage;
  isOpen: boolean;
  onClose: () => void;
  onMarkAsRead: () => void;
  onMarkAsUnread: () => void;
  onMarkAsResolved: () => void;
  onReply: () => void;
}

const REPLY_TEMPLATES = [
  {
    id: "custom",
    name: "Custom Reply",
    content: "",
  },
  {
    id: "acknowledge",
    name: "Acknowledge Receipt",
    content: `Hi {name},

Thank you for reaching out to us. We've received your message regarding "{subject}" and our team is looking into it.

We'll get back to you as soon as possible with a resolution.

Best regards,
Support Team`,
  },
  {
    id: "resolved",
    name: "Issue Resolved",
    content: `Hi {name},

Good news! We've successfully resolved the issue you reported about "{subject}".

If you continue experiencing any problems or have additional questions, please don't hesitate to reach out.

Best regards,
Support Team`,
  },
  {
    id: "investigating",
    name: "Under Investigation",
    content: `Hi {name},

Thank you for bringing this to our attention. Our technical team is currently investigating the issue with "{subject}".

We'll keep you updated on our progress and reach out once we have more information.

Best regards,
Support Team`,
  },
  {
    id: "more-info",
    name: "Request More Information",
    content: `Hi {name},

Thank you for contacting us about "{subject}".

To help us assist you better, could you please provide additional details:
- [Specify what information you need]
- [Any screenshots or examples if applicable]

We look forward to hearing from you.

Best regards,
Support Team`,
  },
];

export function MessageDetailModal({
  message,
  isOpen,
  onClose,
  onMarkAsRead,
  onMarkAsUnread,
  onMarkAsResolved,
  onReply,
}: MessageDetailModalProps) {
  const [replyText, setReplyText] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("custom");
  const [isReplying, setIsReplying] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { toast } = useToast();

  const applyTemplate = (templateId: string) => {
    const template = REPLY_TEMPLATES.find((t) => t.id === templateId);
    if (template && template.content) {
      const personalizedContent = template.content
        .replace(/{name}/g, message.name.split(" ")[0])
        .replace(/{subject}/g, message.subject)
        .replace(/{email}/g, message.email);
      setReplyText(personalizedContent);
    } else {
      setReplyText("");
    }
  };

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    applyTemplate(templateId);
  };

  const handleSendReply = () => {
    const user = getAuthenticatedUser();
    if (!user || !canPerformAction(user, "reply_message")) {
      toast({
        title: "Access denied",
        description: "You don't have permission to reply to messages.",
        variant: "destructive",
      });
      return;
    }

    if (!replyText.trim()) {
      toast({
        title: "Reply cannot be empty",
        description: "Please enter a reply message.",
        variant: "destructive",
      });
      return;
    }

    logAdminAction(
      user.id,
      user.name,
      "REPLY_MESSAGE",
      "MESSAGE",
      `Sent reply to ${message.name} (${message.email}) - Subject: "${message.subject}" - Template: ${selectedTemplate}`,
    );

    toast({
      title: "Reply sent successfully",
      description: `Your reply has been sent to ${message.name} at ${message.email}`,
      duration: 5000,
    });

    setReplyText("");
    setSelectedTemplate("custom");
    setIsReplying(false);
    setShowPreview(false);
    onReply();
    onClose();
  };

  const handleStartReply = () => {
    const user = getAuthenticatedUser();
    if (!user || !canPerformAction(user, "reply_message")) {
      toast({
        title: "Access denied",
        description: "You don't have permission to reply to messages.",
        variant: "destructive",
      });
      return;
    }
    setIsReplying(true);
  };

  const handleCancelReply = () => {
    setIsReplying(false);
    setReplyText("");
    setSelectedTemplate("custom");
    setShowPreview(false);
  };

  const getStatusBadge = (status: ContactMessage["status"]) => {
    switch (status) {
      case "unread":
        return (
          <Badge variant="destructive" className="flex items-center gap-1">
            <Mail className="h-3 w-3" />
            Unread
          </Badge>
        );
      case "read":
        return (
          <Badge variant="secondary" className="flex items-center gap-1">
            <MailOpen className="h-3 w-3" />
            Read
          </Badge>
        );
      case "resolved":
        return (
          <Badge className="bg-emerald-500 text-white hover:bg-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" />
            Resolved
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: ContactMessage["priority"]) => {
    switch (priority) {
      case "high":
        return (
          <Badge
            variant="destructive"
            className="flex items-center gap-1 shadow-sm"
          >
            <AlertTriangle className="h-3 w-3" />
            High Priority
          </Badge>
        );
      case "medium":
        return (
          <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200 flex items-center gap-1">
            Medium Priority
          </Badge>
        );
      case "low":
        return (
          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 flex items-center gap-1">
            Low Priority
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] p-0 flex flex-col gap-0">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 flex-shrink-0">
          <div className="flex items-start gap-4 flex-1">
            <Avatar className="h-16 w-16 ring-4 ring-white shadow-lg">
              <AvatarFallback className="bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white font-bold text-xl">
                {message.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-3 flex-1">
              <div className="flex items-start justify-between">
                <h2 className="text-2xl font-bold text-slate-900">
                  {message.name}
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onClose}
                  className="h-8 w-8 hover:bg-white"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center flex-wrap gap-2">
                <Badge
                  variant="outline"
                  className="flex items-center gap-1 text-xs font-medium px-2.5 py-1"
                >
                  <Globe className="h-3 w-3" />
                  {message.panel}
                </Badge>
                {getPriorityBadge(message.priority)}
                {getStatusBadge(message.status)}
              </div>
              <div className="flex items-center flex-wrap gap-4 text-sm text-slate-600">
                <span className="flex items-center gap-1.5 font-medium">
                  <User className="h-3.5 w-3.5" />
                  {message.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {format(
                    new Date(message.createdAt),
                    "MMM d, yyyy 'at' h:mm a",
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-6 space-y-6">
              {/* Subject */}
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Subject
                </Label>
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-lg p-4">
                  <h3 className="text-xl font-semibold text-slate-900 leading-snug">
                    {message.subject}
                  </h3>
                </div>
              </div>

              {/* Original Message */}
              <div className="space-y-3">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Message
                </Label>
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                  <p className="text-slate-700 leading-relaxed text-base whitespace-pre-wrap">
                    {message.message}
                  </p>
                </div>
              </div>

              {/* Reply Section */}
              {!isReplying && (
                <div className="flex justify-end pt-2">
                  <Button
                    onClick={handleStartReply}
                    size="lg"
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all"
                  >
                    <Reply className="h-4 w-4 mr-2" />
                    Reply to Message
                  </Button>
                </div>
              )}

              {isReplying && (
                <div className="space-y-4 pt-4 border-t-2 border-dashed border-slate-200">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-blue-600" />
                      Compose Reply to {message.name.split(" ")[0]}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowPreview(!showPreview)}
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        {showPreview ? "Edit" : "Preview"}
                      </Button>
                    </div>
                  </div>

                  {/* Template Selector */}
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-slate-600">
                      Quick Templates
                    </Label>
                    <Select
                      value={selectedTemplate}
                      onValueChange={handleTemplateChange}
                    >
                      <SelectTrigger className="bg-white border-slate-300">
                        <SelectValue placeholder="Choose a template..." />
                      </SelectTrigger>
                      <SelectContent>
                        {REPLY_TEMPLATES.map((template) => (
                          <SelectItem key={template.id} value={template.id}>
                            {template.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Reply Editor or Preview */}
                  {showPreview ? (
                    <div className="bg-white border-2 border-blue-200 rounded-xl p-6 shadow-sm">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600 pb-3 border-b">
                          <strong>To:</strong> {message.name} ({message.email})
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600 pb-3 border-b">
                          <strong>Re:</strong> {message.subject}
                        </div>
                        <div className="pt-2">
                          <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {replyText || "No reply content yet..."}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gradient-to-br from-slate-50 to-blue-50/50 border-2 border-slate-200 rounded-xl p-5 shadow-sm">
                      <Textarea
                        placeholder="Type your reply here... Use the templates above for quick responses."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="min-h-[220px] resize-none border-0 bg-white focus-visible:ring-2 focus-visible:ring-blue-500 text-base leading-relaxed rounded-lg shadow-sm"
                        autoFocus
                      />
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-200">
                        <span className="text-xs text-slate-500">
                          {replyText.length} characters •{" "}
                          {replyText.split(/\s+/).filter(Boolean).length} words
                        </span>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            onClick={handleCancelReply}
                            className="hover:bg-slate-100 border-slate-300 bg-transparent"
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleSendReply}
                            disabled={!replyText.trim()}
                            size="lg"
                            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Send className="h-4 w-4 mr-2" />
                            Send Reply
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="pb-4" />
            </div>
          </ScrollArea>
        </div>

        {/* Footer Actions */}
        <div className="border-t bg-gradient-to-r from-slate-50 to-slate-100/50 p-5 flex justify-between items-center flex-shrink-0 shadow-inner">
          <div className="flex gap-2">
            {message.status === "unread" ? (
              <Button
                variant="outline"
                onClick={() => {
                  onMarkAsRead();
                  onClose();
                }}
                className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors"
              >
                <MailOpen className="h-4 w-4 mr-2" />
                Mark as Read
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  onMarkAsUnread();
                  onClose();
                }}
                className="hover:bg-orange-50 hover:border-orange-300 hover:text-orange-700 transition-colors"
              >
                <Mail className="h-4 w-4 mr-2" />
                Mark as Unread
              </Button>
            )}

            {message.status !== "resolved" && (
              <Button
                variant="outline"
                onClick={() => {
                  onMarkAsResolved();
                  onClose();
                }}
                className="text-emerald-700 border-emerald-300 hover:bg-emerald-50 hover:border-emerald-400 transition-colors"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Mark as Resolved
              </Button>
            )}
          </div>
          <Button
            variant="ghost"
            onClick={onClose}
            className="hover:bg-slate-200"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}




