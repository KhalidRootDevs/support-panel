"use client";

import type React from "react";
import { useEffect, useState, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { getAuthenticatedUser, logout, type User } from "@/lib/auth";
import {
  filterNavigationByPermissions,
  type NavigationItem,
} from "@/lib/permissions";
import {
  Settings,
  LogOut,
  UserIcon,
  Bell,
  Shield,
  LayoutDashboard,
  MessageSquare,
  Users,
  BarChart3,
  FileText,
  Cog,
  Activity,
  ShieldCheck,
  Crown,
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const navigationItems: NavigationItem[] = [
  {
    title: "Overview",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Analytics",
    url: "/dashboard/analytics",
    icon: BarChart3,
    permissions: ["view_analytics"],
  },
  {
    title: "Contact Messages",
    url: "/dashboard/contacts",
    icon: MessageSquare,
    permissions: ["manage_messages"],
  },
  {
    title: "Super Users",
    url: "/dashboard/users",
    icon: Users,
    permissions: ["manage_users"],
  },

  // {
  //   title: "Reports",
  //   url: "/dashboard/reports",
  //   icon: FileText,
  //   permissions: ["view_analytics"],
  // },
  {
    title: "Admin Logs",
    url: "/dashboard/logs",
    icon: Activity,
    permissions: ["view_logs"],
  },
];

const settingsItems: NavigationItem[] = [
  {
    title: "Settings",
    url: "/dashboard/settings",
    icon: Cog,
    permissions: ["manage_users"],
  },
];

const roleColors = {
  super_admin:
    "bg-gradient-to-r from-red-500 to-pink-500 text-white border-red-300",
  admin: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  moderator:
    "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  support: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
};

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [user, setUser] = useState<User | null>(null);
  const [unreadCount] = useState(12); // Mock unread count
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const authenticatedUser = getAuthenticatedUser();
    if (!authenticatedUser) {
      router.push("/");
      return;
    }
    setUser(authenticatedUser);
  }, [router]);

  const handleLogout = () => {
    logout();
  };

  const filteredNavigationItems = useMemo(
    () => (user ? filterNavigationByPermissions(navigationItems, user) : []),
    [user],
  );
  const filteredSettingsItems = useMemo(
    () => (user ? filterNavigationByPermissions(settingsItems, user) : []),
    [user],
  );

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center space-x-2 px-2 py-2">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-foreground">
                Support Panel
              </h1>
              <p className="text-xs text-muted-foreground">Admin Dashboard</p>
            </div>
          </div>
          <div className="px-2 pb-2">
            <Badge className={`text-xs font-semibold ${roleColors[user.role]}`}>
              {user.role === "super_admin" && (
                <Crown className="h-3 w-3 mr-1" />
              )}
              {user.role !== "super_admin" && user.role === "admin" && (
                <ShieldCheck className="h-3 w-3 mr-1" />
              )}
              {user.role === "super_admin"
                ? "SUPER ADMIN"
                : user.role.replace("_", " ").toUpperCase()}
            </Badge>
            {user.role === "super_admin" && (
              <div className="text-xs text-muted-foreground mt-1 px-1">
                ✓ Full System Access
              </div>
            )}
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredNavigationItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.url}
                      tooltip={item.title}
                    >
                      <Link href={item.url} prefetch={true}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {filteredSettingsItems.length > 0 && (
            <SidebarGroup>
              <SidebarGroupLabel>System</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {filteredSettingsItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={pathname === item.url}
                        tooltip={item.title}
                      >
                        <Link href={item.url} prefetch={true}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  >
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarFallback
                        className={`font-medium rounded-lg ${
                          user.role === "super_admin"
                            ? "bg-gradient-to-r from-red-500 to-pink-500 text-white"
                            : "bg-primary/10 text-primary"
                        }`}
                      >
                        {user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">
                        {user.name}
                      </span>
                      <span className="truncate text-xs">{user.email}</span>
                    </div>
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="min-w-56 rounded-lg"
                  style={{ width: "var(--radix-dropdown-menu-trigger-width)" }}
                  side="bottom"
                  align="end"
                  sideOffset={4}
                >
                  <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                      <Avatar className="h-8 w-8 rounded-lg">
                        <AvatarFallback
                          className={`font-medium rounded-lg ${
                            user.role === "super_admin"
                              ? "bg-gradient-to-r from-red-500 to-pink-500 text-white"
                              : "bg-primary/10 text-primary"
                          }`}
                        >
                          {user.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-semibold">
                          {user.name}
                        </span>
                        <span className="truncate text-xs">{user.email}</span>
                        <Badge
                          className={`text-xs mt-1 w-fit ${roleColors[user.role]}`}
                        >
                          {user.role === "super_admin" && (
                            <Crown className="h-3 w-3 mr-1" />
                          )}
                          {user.role === "super_admin"
                            ? "SUPER ADMIN"
                            : user.role.replace("_", " ")}
                        </Badge>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <UserIcon className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  {filteredSettingsItems.length > 0 && (
                    <DropdownMenuItem>
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="flex-1" />
          {user.role === "super_admin" && (
            <Badge
              variant="outline"
              className="bg-gradient-to-r from-red-50 to-pink-50 border-red-200 text-red-700"
            >
              <Crown className="h-3 w-3 mr-1" />
              Super Admin
            </Badge>
          )}
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center"
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </Badge>
            )}
          </Button>
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
