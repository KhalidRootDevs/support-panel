"use client";

import { useState } from "react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import { getAuthenticatedUser, logAdminAction } from "@/lib/auth";
import { canPerformAction } from "@/lib/permissions";
import { useToast } from "@/hooks/use-toast";
import {
  Users,
  Plus,
  Search,
  Edit,
  Trash2,
  Shield,
  ShieldCheck,
  Clock,
  Mail,
  MapPin,
  Calendar,
  Activity,
  UserCheck,
  UserX,
  Power,
  PowerOff,
  AlertTriangle,
} from "lucide-react";

interface SuperUser {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "admin" | "moderator" | "support";
  status: "active" | "inactive" | "suspended";
  avatar?: string;
  phone?: string;
  location?: string;
  joinedAt: string;
  lastActive: string;
  permissions: string[];
  messagesHandled: number;
  responseTime: string;
}

const mockUsers: SuperUser[] = [
  {
    id: "1",
    name: "John Smith",
    email: "john.smith@company.com",
    role: "super_admin",
    status: "active",
    phone: "+1 (555) 123-4567",
    location: "New York, USA",
    joinedAt: "2023-01-15",
    lastActive: "2 minutes ago",
    permissions: ["all"],
    messagesHandled: 1247,
    responseTime: "2.3 min",
  },
  {
    id: "2",
    name: "Sarah Johnson",
    email: "sarah.johnson@company.com",
    role: "admin",
    status: "active",
    phone: "+1 (555) 987-6543",
    location: "California, USA",
    joinedAt: "2023-02-20",
    lastActive: "15 minutes ago",
    permissions: ["manage_messages", "view_analytics", "manage_users"],
    messagesHandled: 892,
    responseTime: "3.1 min",
  },
  {
    id: "3",
    name: "Mike Wilson",
    email: "mike.wilson@company.com",
    role: "moderator",
    status: "active",
    phone: "+1 (555) 456-7890",
    location: "Texas, USA",
    joinedAt: "2023-03-10",
    lastActive: "1 hour ago",
    permissions: ["manage_messages", "view_analytics"],
    messagesHandled: 456,
    responseTime: "4.2 min",
  },
  {
    id: "4",
    name: "Emily Davis",
    email: "emily.davis@company.com",
    role: "support",
    status: "inactive",
    phone: "+1 (555) 321-0987",
    location: "Florida, USA",
    joinedAt: "2023-04-05",
    lastActive: "2 days ago",
    permissions: ["manage_messages"],
    messagesHandled: 234,
    responseTime: "5.8 min",
  },
];

const roleColors = {
  super_admin: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  admin: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  moderator:
    "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  support: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
};

const statusColors = {
  active: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  inactive: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
  suspended: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

export function SuperUserManagement() {
  const [users, setUsers] = useState<SuperUser[]>(mockUsers);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SuperUser | null>(null);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<SuperUser | null>(null);
  const { toast } = useToast();

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === "all" || user.role === selectedRole;
    const matchesStatus =
      selectedStatus === "all" || user.status === selectedStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleStatusToggle = (
    userId: string,
    newStatus: "active" | "inactive",
    e?: React.MouseEvent,
  ) => {
    if (e) {
      e.stopPropagation();
    }

    const currentUser = getAuthenticatedUser();
    if (!currentUser || !canPerformAction(currentUser, "manage_users")) {
      toast({
        title: "Access denied",
        description: "You don't have permission to modify user status.",
        variant: "destructive",
      });
      return;
    }

    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return;

    setUsers(
      users.map((user) =>
        user.id === userId ? { ...user, status: newStatus } : user,
      ),
    );

    // Log the action
    logAdminAction(
      currentUser.id,
      currentUser.name,
      "CHANGE_USER_STATUS",
      "USER",
      `Changed user status for ${targetUser.name} (${targetUser.email}) from ${targetUser.status} to ${newStatus}`,
    );

    toast({
      title: "User status updated",
      description: `${targetUser.name} has been ${newStatus === "active" ? "activated" : "deactivated"}.`,
    });
  };

  const handleDeleteClick = (user: SuperUser, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }

    const currentUser = getAuthenticatedUser();
    if (!currentUser || !canPerformAction(currentUser, "manage_users")) {
      toast({
        title: "Access denied",
        description: "You don't have permission to delete users.",
        variant: "destructive",
      });
      return;
    }

    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!userToDelete) return;

    const currentUser = getAuthenticatedUser();
    if (!currentUser) return;

    setUsers(users.filter((user) => user.id !== userToDelete.id));

    // Log the action
    logAdminAction(
      currentUser.id,
      currentUser.name,
      "DELETE_USER",
      "USER",
      `Deleted user ${userToDelete.name} (${userToDelete.email}) with role ${userToDelete.role}`,
    );

    toast({
      title: "User deleted",
      description: `${userToDelete.name} has been removed from the system.`,
      variant: "destructive",
    });

    setIsDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const handleEditUser = (user: SuperUser, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }

    const currentUser = getAuthenticatedUser();
    if (!currentUser || !canPerformAction(currentUser, "manage_users")) {
      toast({
        title: "Access denied",
        description: "You don't have permission to edit users.",
        variant: "destructive",
      });
      return;
    }

    // Log the action
    logAdminAction(
      currentUser.id,
      currentUser.name,
      "EDIT_USER",
      "USER",
      `Opened edit dialog for user ${user.name} (${user.email})`,
    );

    setSelectedUser(user);
    setIsEditUserOpen(true);
  };

  const handleCreateUser = () => {
    const currentUser = getAuthenticatedUser();
    if (!currentUser || !canPerformAction(currentUser, "manage_users")) {
      toast({
        title: "Access denied",
        description: "You don't have permission to create users.",
        variant: "destructive",
      });
      return;
    }

    // Log the action
    logAdminAction(
      currentUser.id,
      currentUser.name,
      "CREATE_USER",
      "USER",
      "Opened create user dialog",
    );

    setIsAddUserOpen(true);
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "super_admin":
        return <ShieldCheck className="h-4 w-4" />;
      case "admin":
        return <Shield className="h-4 w-4" />;
      case "moderator":
        return <UserCheck className="h-4 w-4" />;
      case "support":
        return <Users className="h-4 w-4" />;
      default:
        return <Users className="h-4 w-4" />;
    }
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Super User Management
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage admin users and their permissions across the support panel
            </p>
          </div>
          <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleCreateUser}>
                <Plus className="mr-2 h-4 w-4" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Add New Super User</DialogTitle>
                <DialogDescription>
                  Create a new admin user with specific roles and permissions.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" placeholder="Enter full name" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" placeholder="Enter email" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" placeholder="Enter phone number" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" placeholder="Enter location" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="super_admin">Super Admin</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="moderator">Moderator</SelectItem>
                        <SelectItem value="support">Support</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="permissions">Permissions</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center space-x-2">
                      <Switch id="manage_messages" />
                      <Label htmlFor="manage_messages" className="text-sm">
                        Manage Messages
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch id="view_analytics" />
                      <Label htmlFor="view_analytics" className="text-sm">
                        View Analytics
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch id="manage_users" />
                      <Label htmlFor="manage_users" className="text-sm">
                        Manage Users
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch id="system_settings" />
                      <Label htmlFor="system_settings" className="text-sm">
                        System Settings
                      </Label>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsAddUserOpen(false)}
                >
                  Cancel
                </Button>
                <Button onClick={() => setIsAddUserOpen(false)}>
                  Create User
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
              <p className="text-xs text-muted-foreground">
                Active admin users
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Users
              </CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {users.filter((u) => u.status === "active").length}
              </div>
              <p className="text-xs text-muted-foreground">Currently online</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Super Admins
              </CardTitle>
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {users.filter((u) => u.role === "super_admin").length}
              </div>
              <p className="text-xs text-muted-foreground">Full access users</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Avg Response
              </CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3.6 min</div>
              <p className="text-xs text-muted-foreground">
                Average response time
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle>User Management</CardTitle>
            <CardDescription>
              Search, filter, and manage your super users
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search users by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="moderator">Moderator</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                </SelectContent>
              </Select>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Users Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Performance</TableHead>
                    <TableHead>Last Active</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage
                              src={user.avatar || "/placeholder.svg"}
                              alt={user.name}
                            />
                            <AvatarFallback>
                              {user.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{user.name}</div>
                            <div className="text-sm text-muted-foreground flex items-center">
                              <Mail className="h-3 w-3 mr-1" />
                              {user.email}
                            </div>
                            {user.location && (
                              <div className="text-xs text-muted-foreground flex items-center">
                                <MapPin className="h-3 w-3 mr-1" />
                                {user.location}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={roleColors[user.role]}>
                          <div className="flex items-center space-x-1">
                            {getRoleIcon(user.role)}
                            <span className="capitalize">
                              {user.role.replace("_", " ")}
                            </span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[user.status]}>
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{user.messagesHandled} messages</div>
                          <div className="text-muted-foreground">
                            {user.responseTime} avg response
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{user.lastActive}</div>
                          <div className="text-muted-foreground flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            Joined {user.joinedAt}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Edit User Button */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={(e) => handleEditUser(user, e)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Edit User</TooltipContent>
                          </Tooltip>

                          {/* Activate/Deactivate Button */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={(e) =>
                                  handleStatusToggle(
                                    user.id,
                                    user.status === "active"
                                      ? "inactive"
                                      : "active",
                                    e,
                                  )
                                }
                              >
                                {user.status === "active" ? (
                                  <PowerOff className="h-4 w-4 text-orange-500" />
                                ) : (
                                  <Power className="h-4 w-4 text-green-500" />
                                )}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              {user.status === "active"
                                ? "Deactivate User"
                                : "Activate User"}
                            </TooltipContent>
                          </Tooltip>

                          {/* Delete User Button */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:text-destructive hover:bg-destructive/10"
                                onClick={(e) => handleDeleteClick(user, e)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Delete User</TooltipContent>
                          </Tooltip>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Delete Confirmation Dialog */}
        <AlertDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
        >
          <AlertDialogContent className="max-w-md">
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                Confirm Deletion
              </AlertDialogTitle>
              <AlertDialogDescription className="pt-3">
                {userToDelete && (
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Are you sure you want to delete this user? This action
                      cannot be undone.
                    </p>
                    <div className="bg-muted/50 p-4 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-destructive/10 text-destructive">
                            {userToDelete.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-foreground">
                            {userToDelete.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {userToDelete.email}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge
                              variant="outline"
                              className={roleColors[userToDelete.role]}
                            >
                              {userToDelete.role.replace("_", " ")}
                            </Badge>
                            <Badge
                              variant="outline"
                              className={statusColors[userToDelete.status]}
                            >
                              {userToDelete.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm font-medium text-destructive">
                      This will permanently remove the user and all associated
                      data.
                    </p>
                  </div>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-2">
              <AlertDialogCancel onClick={() => setUserToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete User
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}
