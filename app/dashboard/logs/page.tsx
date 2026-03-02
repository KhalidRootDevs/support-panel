"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Activity,
  Search,
  Download,
  Trash2,
  Eye,
  Copy,
  Calendar,
  User,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  Globe,
  Monitor,
  MoreVertical,
} from "lucide-react";
import {
  getAdminLogs,
  clearAdminLogs,
  getAuthenticatedUser,
  logAdminAction,
  type AdminLog,
} from "@/lib/auth";
import { ACTION_LABELS } from "@/lib/permissions";
import { PermissionGuard } from "@/components/permission-guard";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useToast } from "@/hooks/use-toast";

const actionColors = {
  LOGIN: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  LOGOUT: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
  CREATE_USER: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  EDIT_USER:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  DELETE_USER: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  VIEW_MESSAGE: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  EDIT_MESSAGE:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  DELETE_MESSAGE: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  CLEAR_LOGS:
    "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  default: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
};

const resourceIcons = {
  AUTH: Shield,
  USER: User,
  MESSAGE: Activity,
  LOGS: Activity,
  SETTINGS: Monitor,
  default: Activity,
};

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AdminLog[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAction, setSelectedAction] = useState<string>("all");
  const [selectedResource, setSelectedResource] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<string>("all");
  const [dateRange, setDateRange] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<AdminLog | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadLogs();
  }, []);

  useEffect(() => {
    filterLogs();
  }, [
    logs,
    searchTerm,
    selectedAction,
    selectedResource,
    selectedUser,
    dateRange,
  ]);

  const loadLogs = () => {
    setIsLoading(true);
    const adminLogs = getAdminLogs();
    setLogs(adminLogs);
    setIsLoading(false);
  };

  const filterLogs = () => {
    let filtered = [...logs];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (log) =>
          log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.resource.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.details.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Action filter
    if (selectedAction !== "all") {
      filtered = filtered.filter((log) => log.action === selectedAction);
    }

    // Resource filter
    if (selectedResource !== "all") {
      filtered = filtered.filter((log) => log.resource === selectedResource);
    }

    // User filter
    if (selectedUser !== "all") {
      filtered = filtered.filter((log) => log.userId === selectedUser);
    }

    // Date range filter
    if (dateRange !== "all") {
      const now = new Date();
      const filterDate = new Date();

      switch (dateRange) {
        case "today":
          filterDate.setHours(0, 0, 0, 0);
          break;
        case "week":
          filterDate.setDate(now.getDate() - 7);
          break;
        case "month":
          filterDate.setMonth(now.getMonth() - 1);
          break;
      }

      filtered = filtered.filter(
        (log) => new Date(log.timestamp) >= filterDate,
      );
    }

    setFilteredLogs(filtered);
  };

  const handleClearLogs = () => {
    const user = getAuthenticatedUser();
    if (user) {
      clearAdminLogs();
      loadLogs();

      toast({
        title: "Logs cleared",
        description: "All admin logs have been cleared successfully.",
      });
    }
  };

  const handleExportLogs = () => {
    const user = getAuthenticatedUser();
    if (user) {
      logAdminAction(
        user.id,
        user.name,
        "EXPORT_REPORT",
        "LOGS",
        "Exported admin logs",
      );

      const csvContent = [
        [
          "Timestamp",
          "User",
          "Action",
          "Resource",
          "Details",
          "IP Address",
        ].join(","),
        ...filteredLogs.map((log) =>
          [
            log.timestamp,
            log.userName,
            log.action,
            log.resource,
            `"${log.details}"`,
            log.ipAddress || "",
          ].join(","),
        ),
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `admin-logs-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);

      loadLogs(); // Refresh to show the export log

      toast({
        title: "Export complete",
        description: `Exported ${filteredLogs.length} log entries to CSV.`,
      });
    }
  };

  const handleViewDetails = (log: AdminLog, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    setSelectedLog(log);
    setIsDetailOpen(true);
  };

  const handleCopyJSON = (log: AdminLog, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    navigator.clipboard.writeText(JSON.stringify(log, null, 2));

    toast({
      title: "Copied to clipboard",
      description: "Log entry JSON has been copied to clipboard.",
    });
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case "LOGIN":
        return <CheckCircle className="h-4 w-4" />;
      case "LOGOUT":
        return <Clock className="h-4 w-4" />;
      case "DELETE_USER":
      case "DELETE_MESSAGE":
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getResourceIcon = (resource: string) => {
    const IconComponent =
      resourceIcons[resource as keyof typeof resourceIcons] ||
      resourceIcons.default;
    return <IconComponent className="h-4 w-4" />;
  };

  const uniqueActions = [...new Set(logs.map((log) => log.action))];
  const uniqueResources = [...new Set(logs.map((log) => log.resource))];
  const uniqueUsers = [
    ...new Set(logs.map((log) => ({ id: log.userId, name: log.userName }))),
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <PermissionGuard permissions={["view_logs"]} resourceName="ADMIN_LOGS">
        <TooltipProvider>
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  Admin Activity Logs
                </h1>
                <p className="text-muted-foreground mt-2">
                  Monitor and audit all administrative actions in the system
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleExportLogs}>
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Clear Logs
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Clear Admin Logs</DialogTitle>
                      <DialogDescription>
                        Are you sure you want to clear all admin logs? This
                        action cannot be undone.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="outline">Cancel</Button>
                      <Button variant="destructive" onClick={handleClearLogs}>
                        Clear All Logs
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Actions
                  </CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{logs.length}</div>
                  <p className="text-xs text-muted-foreground">All time</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Today</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {
                      logs.filter(
                        (log) =>
                          new Date(log.timestamp).toDateString() ===
                          new Date().toDateString(),
                      ).length
                    }
                  </div>
                  <p className="text-xs text-muted-foreground">Actions today</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Active Users
                  </CardTitle>
                  <User className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{uniqueUsers.length}</div>
                  <p className="text-xs text-muted-foreground">Unique users</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Critical Actions
                  </CardTitle>
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {
                      logs.filter(
                        (log) =>
                          log.action.includes("DELETE") ||
                          log.action === "CLEAR_LOGS",
                      ).length
                    }
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Deletions & clears
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Filters and Search */}
            <Card>
              <CardHeader>
                <CardTitle>Activity Logs</CardTitle>
                <CardDescription>
                  Search, filter, and monitor administrative actions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col lg:flex-row gap-4 mb-6">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Search logs by user, action, or details..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select
                    value={selectedAction}
                    onValueChange={setSelectedAction}
                  >
                    <SelectTrigger className="w-full lg:w-[180px]">
                      <SelectValue placeholder="Filter by action" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Actions</SelectItem>
                      {uniqueActions.map((action) => (
                        <SelectItem key={action} value={action}>
                          {ACTION_LABELS[action] || action}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={selectedResource}
                    onValueChange={setSelectedResource}
                  >
                    <SelectTrigger className="w-full lg:w-[180px]">
                      <SelectValue placeholder="Filter by resource" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Resources</SelectItem>
                      {uniqueResources.map((resource) => (
                        <SelectItem key={resource} value={resource}>
                          {resource}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={dateRange} onValueChange={setDateRange}>
                    <SelectTrigger className="w-full lg:w-[180px]">
                      <SelectValue placeholder="Date range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">Last 7 Days</SelectItem>
                      <SelectItem value="month">Last 30 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Logs Table */}
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Resource</TableHead>
                        <TableHead>Details</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLogs.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={6}
                            className="text-center py-8 text-muted-foreground"
                          >
                            No logs found matching your criteria
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredLogs.map((log) => (
                          <TableRow key={log.id}>
                            <TableCell>
                              <div className="text-sm">
                                <div>{formatTimestamp(log.timestamp)}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback className="text-xs">
                                    {log.userName
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")
                                      .toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <div className="font-medium text-sm">
                                    {log.userName}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    ID: {log.userId}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge
                                className={
                                  actionColors[
                                    log.action as keyof typeof actionColors
                                  ] || actionColors.default
                                }
                              >
                                <div className="flex items-center space-x-1">
                                  {getActionIcon(log.action)}
                                  <span>
                                    {ACTION_LABELS[log.action] || log.action}
                                  </span>
                                </div>
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-1">
                                {getResourceIcon(log.resource)}
                                <span className="text-sm">{log.resource}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div
                                className="text-sm max-w-xs truncate"
                                title={log.details}
                              >
                                {log.details}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                {/* View Details Button */}
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8"
                                      onClick={(e) => handleViewDetails(log, e)}
                                    >
                                      <Eye className="h-4 w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>View Details</TooltipContent>
                                </Tooltip>

                                {/* Copy JSON Button */}
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8"
                                      onClick={(e) => handleCopyJSON(log, e)}
                                    >
                                      <Copy className="h-4 w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Copy JSON</TooltipContent>
                                </Tooltip>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Log Detail Dialog */}
            <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Log Entry Details</DialogTitle>
                  <DialogDescription>
                    Complete information about this administrative action
                  </DialogDescription>
                </DialogHeader>
                {selectedLog && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium">Timestamp</Label>
                        <p className="text-sm text-muted-foreground">
                          {formatTimestamp(selectedLog.timestamp)}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">User</Label>
                        <p className="text-sm text-muted-foreground">
                          {selectedLog.userName} (ID: {selectedLog.userId})
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Action</Label>
                        <Badge
                          className={
                            actionColors[
                              selectedLog.action as keyof typeof actionColors
                            ] || actionColors.default
                          }
                        >
                          {ACTION_LABELS[selectedLog.action] ||
                            selectedLog.action}
                        </Badge>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Resource</Label>
                        <p className="text-sm text-muted-foreground">
                          {selectedLog.resource}
                        </p>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Details</Label>
                      <p className="text-sm text-muted-foreground mt-1">
                        {selectedLog.details}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium">
                          IP Address
                        </Label>
                        <p className="text-sm text-muted-foreground flex items-center">
                          <Globe className="h-3 w-3 mr-1" />
                          {selectedLog.ipAddress || "N/A"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">
                          User Agent
                        </Label>
                        <p
                          className="text-sm text-muted-foreground truncate"
                          title={selectedLog.userAgent}
                        >
                          {selectedLog.userAgent || "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsDetailOpen(false)}
                  >
                    Close
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </TooltipProvider>
      </PermissionGuard>
    </DashboardLayout>
  );
}
