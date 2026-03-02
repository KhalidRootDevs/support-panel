"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { mockMessages, type ContactMessage } from "@/lib/mock-data";
import { MessageDetailModal } from "@/components/message-detail-modal";
import { getAuthenticatedUser, logAdminAction } from "@/lib/auth";
import { canPerformAction } from "@/lib/permissions";
import {
  Search,
  Filter,
  Eye,
  CheckCircle,
  MessageSquare,
  Clock,
  Mail,
  MailOpen,
  CheckCircle2,
  Reply,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export function ContactMessagesTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [panelFilter, setPanelFilter] = useState<string>("all");
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(
    null,
  );
  const [messages, setMessages] = useState<ContactMessage[]>(mockMessages);
  const { toast } = useToast();

  // Get unique panels for filter
  const uniquePanels = useMemo(() => {
    const panels = [...new Set(messages.map((msg) => msg.panel))];
    return panels.sort();
  }, [messages]);

  // Get unique subjects for filter
  const uniqueSubjects = useMemo(() => {
    const subjects = [...new Set(messages.map((msg) => msg.subject))];
    return subjects.sort();
  }, [messages]);

  // Filter messages based on search and filters
  const filteredMessages = useMemo(() => {
    return messages.filter((message) => {
      const matchesSearch =
        message.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.message.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || message.status === statusFilter;
      const matchesPanel =
        panelFilter === "all" || message.panel === panelFilter;
      const matchesSubject =
        subjectFilter === "all" || message.subject === subjectFilter;

      return matchesSearch && matchesStatus && matchesPanel && matchesSubject;
    });
  }, [messages, searchTerm, statusFilter, panelFilter, subjectFilter]);

  const handleMarkAsRead = (messageId: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }

    const user = getAuthenticatedUser();
    if (!user || !canPerformAction(user, "edit_message")) {
      toast({
        title: "Access denied",
        description: "You don't have permission to modify messages.",
        variant: "destructive",
      });
      return;
    }

    const message = messages.find((m) => m.id === messageId);
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              status: "read" as const,
              updatedAt: new Date().toISOString(),
            }
          : msg,
      ),
    );

    if (message) {
      logAdminAction(
        user.id,
        user.name,
        "MARK_READ",
        "MESSAGE",
        `Marked message from ${message.name} (${message.email}) as read - Subject: "${message.subject}"`,
      );
    }

    toast({
      title: "Message marked as read",
      description: "The message status has been updated.",
    });
  };

  const handleMarkAsUnread = (messageId: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }

    const user = getAuthenticatedUser();
    if (!user || !canPerformAction(user, "edit_message")) {
      toast({
        title: "Access denied",
        description: "You don't have permission to modify messages.",
        variant: "destructive",
      });
      return;
    }

    const message = messages.find((m) => m.id === messageId);
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              status: "unread" as const,
              updatedAt: new Date().toISOString(),
            }
          : msg,
      ),
    );

    if (message) {
      logAdminAction(
        user.id,
        user.name,
        "MARK_UNREAD",
        "MESSAGE",
        `Marked message from ${message.name} (${message.email}) as unread - Subject: "${message.subject}"`,
      );
    }

    toast({
      title: "Message marked as unread",
      description: "The message status has been updated.",
    });
  };

  const handleMarkAsResolved = (messageId: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }

    const user = getAuthenticatedUser();
    if (!user || !canPerformAction(user, "edit_message")) {
      toast({
        title: "Access denied",
        description: "You don't have permission to modify messages.",
        variant: "destructive",
      });
      return;
    }

    const message = messages.find((m) => m.id === messageId);
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              status: "resolved" as const,
              updatedAt: new Date().toISOString(),
            }
          : msg,
      ),
    );

    if (message) {
      logAdminAction(
        user.id,
        user.name,
        "MARK_RESOLVED",
        "MESSAGE",
        `Resolved message from ${message.name} (${message.email}) - Subject: "${message.subject}"`,
      );
    }

    toast({
      title: "Message resolved",
      description: "The message has been marked as resolved.",
    });
  };

  const handleReply = (message: ContactMessage, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }

    const user = getAuthenticatedUser();
    if (!user || !canPerformAction(user, "reply_message")) {
      toast({
        title: "Access denied",
        description: "You don't have permission to reply to messages.",
        variant: "destructive",
      });
      return;
    }

    // Open the message detail modal in reply mode
    setSelectedMessage(message);

    // Auto mark as read when opening to reply
    if (message.status === "unread") {
      handleMarkAsRead(message.id);
    }
  };

  const handleViewMessage = (message: ContactMessage) => {
    const user = getAuthenticatedUser();
    if (!user || !canPerformAction(user, "view_messages")) {
      toast({
        title: "Access denied",
        description: "You don't have permission to view message details.",
        variant: "destructive",
      });
      return;
    }

    logAdminAction(
      user.id,
      user.name,
      "VIEW_MESSAGE",
      "MESSAGE",
      `Viewed message details from ${message.name} (${message.email}) - Subject: "${message.subject}"`,
    );

    setSelectedMessage(message);
  };

  const getStatusBadge = (status: ContactMessage["status"]) => {
    switch (status) {
      case "unread":
        return <Badge variant="destructive">Unread</Badge>;
      case "read":
        return <Badge variant="secondary">Read</Badge>;
      case "resolved":
        return (
          <Badge
            variant="default"
            className="bg-green-100 text-green-800 hover:bg-green-100"
          >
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
          <Badge variant="destructive" className="text-xs">
            High
          </Badge>
        );
      case "medium":
        return (
          <Badge variant="secondary" className="text-xs">
            Medium
          </Badge>
        );
      case "low":
        return (
          <Badge variant="outline" className="text-xs">
            Low
          </Badge>
        );
      default:
        return null;
    }
  };

  const getStatusCounts = () => {
    const counts = {
      total: messages.length,
      unread: messages.filter((m) => m.status === "unread").length,
      read: messages.filter((m) => m.status === "read").length,
      resolved: messages.filter((m) => m.status === "resolved").length,
    };
    return counts;
  };

  const statusCounts = getStatusCounts();

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Total Messages</p>
                  <p className="text-2xl font-bold">{statusCounts.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-destructive" />
                <div>
                  <p className="text-sm font-medium">Unread</p>
                  <p className="text-2xl font-bold text-destructive">
                    {statusCounts.unread}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Eye className="h-4 w-4 text-blue-500" />
                <div>
                  <p className="text-sm font-medium">Read</p>
                  <p className="text-2xl font-bold text-blue-500">
                    {statusCounts.read}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <div>
                  <p className="text-sm font-medium">Resolved</p>
                  <p className="text-2xl font-bold text-green-500">
                    {statusCounts.resolved}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>Contact Messages</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search messages, names, emails..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="unread">Unread</SelectItem>
                  <SelectItem value="read">Read</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
              <Select value={subjectFilter} onValueChange={setSubjectFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Subjects</SelectItem>
                  {uniqueSubjects.map((subject) => (
                    <SelectItem key={subject} value={subject}>
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={panelFilter} onValueChange={setPanelFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by panel" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Panels</SelectItem>
                  {uniquePanels.map((panel) => (
                    <SelectItem key={panel} value={panel}>
                      {panel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Messages Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Panel</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMessages.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-8 text-muted-foreground"
                      >
                        No messages found matching your criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredMessages.map((message) => (
                      <TableRow
                        key={message.id}
                        className={`cursor-pointer hover:bg-muted/50 ${
                          message.status === "unread"
                            ? "bg-blue-50/50 dark:bg-blue-950/20"
                            : ""
                        }`}
                        onClick={() => handleViewMessage(message)}
                      >
                        <TableCell>
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">
                              {message.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">
                              {message.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {message.email}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium text-sm line-clamp-1">
                            {message.subject}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {message.message}
                          </p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {message.panel}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {getPriorityBadge(message.priority)}
                        </TableCell>
                        <TableCell>{getStatusBadge(message.status)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(message.createdAt), {
                            addSuffix: true,
                          })}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            {/* View Details Button */}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewMessage(message);
                                  }}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>View Details</TooltipContent>
                            </Tooltip>

                            {/* Reply Button */}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={(e) => handleReply(message, e)}
                                >
                                  <Reply className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Send Reply</TooltipContent>
                            </Tooltip>

                            {/* Read/Unread Toggle Button */}
                            {message.status === "unread" ? (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={(e) =>
                                      handleMarkAsRead(message.id, e)
                                    }
                                  >
                                    <MailOpen className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Mark as Read</TooltipContent>
                              </Tooltip>
                            ) : (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={(e) =>
                                      handleMarkAsUnread(message.id, e)
                                    }
                                  >
                                    <Mail className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Mark as Unread</TooltipContent>
                              </Tooltip>
                            )}

                            {/* Resolve Button (only if not already resolved) */}
                            {message.status !== "resolved" && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={(e) =>
                                      handleMarkAsResolved(message.id, e)
                                    }
                                  >
                                    <CheckCircle2 className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  Mark as Resolved
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination Info */}
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Showing {filteredMessages.length} of {messages.length} messages
              </p>
            </div>
          </CardContent>
        </Card>

        {selectedMessage && (
          <MessageDetailModal
            message={selectedMessage}
            isOpen={!!selectedMessage}
            onClose={() => setSelectedMessage(null)}
            onMarkAsRead={() => handleMarkAsRead(selectedMessage.id)}
            onMarkAsUnread={() => handleMarkAsUnread(selectedMessage.id)}
            onMarkAsResolved={() => handleMarkAsResolved(selectedMessage.id)}
            onReply={() => {}}
          />
        )}
      </div>
    </TooltipProvider>
  );
}
