export interface User {
  id: string
  email: string
  name: string
  role: "super_admin" | "admin" | "moderator" | "support"
  permissions: Permission[]
  status: "active" | "inactive" | "suspended"
  avatar?: string
  joinedAt: string
  lastActive: string
}

export interface Permission {
  id: string
  name: string
  description: string
}

export interface AdminLog {
  id: string
  userId: string
  userName: string
  action: string
  resource: string
  details: string
  timestamp: string
  ipAddress?: string
  userAgent?: string
}

export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  super_admin: [{ id: "all", name: "All Permissions", description: "Full system access" }],
  admin: [
    { id: "manage_messages", name: "Manage Messages", description: "View, edit, and respond to messages" },
    { id: "view_analytics", name: "View Analytics", description: "Access analytics and reports" },
    { id: "manage_users", name: "Manage Users", description: "Create and manage user accounts" },
    { id: "view_logs", name: "View Logs", description: "Access admin activity logs" },
  ],
  moderator: [
    { id: "manage_messages", name: "Manage Messages", description: "View, edit, and respond to messages" },
    { id: "view_analytics", name: "View Analytics", description: "Access analytics and reports" },
  ],
  support: [{ id: "manage_messages", name: "Manage Messages", description: "View, edit, and respond to messages" }],
}

const MOCK_USERS: User[] = [
  {
    id: "1",
    email: "admin@support.com",
    name: "Super Admin",
    role: "super_admin",
    permissions: ROLE_PERMISSIONS.super_admin,
    status: "active",
    joinedAt: "2023-01-15",
    lastActive: new Date().toISOString(),
  },
  {
    id: "2",
    email: "john@support.com",
    name: "John Admin",
    role: "admin",
    permissions: ROLE_PERMISSIONS.admin,
    status: "active",
    joinedAt: "2023-02-20",
    lastActive: new Date().toISOString(),
  },
]

export function authenticateUser(email: string, password: string): User | null {
  // Mock authentication - in real app, this would be an API call
  if (email === "admin@support.com" && password === "admin123") {
    const user = MOCK_USERS[0]
    localStorage.setItem("isAuthenticated", "true")
    localStorage.setItem("adminUser", JSON.stringify(user))
    logAdminAction(user.id, user.name, "LOGIN", "AUTH", "User logged in successfully")
    return user
  }

  if (email === "john@support.com" && password === "admin123") {
    const user = MOCK_USERS[1]
    localStorage.setItem("isAuthenticated", "true")
    localStorage.setItem("adminUser", JSON.stringify(user))
    logAdminAction(user.id, user.name, "LOGIN", "AUTH", "User logged in successfully")
    return user
  }

  return null
}

export function getAuthenticatedUser(): User | null {
  if (typeof window === "undefined") return null

  const isAuthenticated = localStorage.getItem("isAuthenticated")
  const userStr = localStorage.getItem("adminUser")

  if (isAuthenticated === "true" && userStr) {
    return JSON.parse(userStr)
  }

  return null
}

export function logout() {
  const user = getAuthenticatedUser()
  if (user) {
    logAdminAction(user.id, user.name, "LOGOUT", "AUTH", "User logged out")
  }

  localStorage.removeItem("isAuthenticated")
  localStorage.removeItem("adminUser")
  window.location.href = "/"
}

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false
  return localStorage.getItem("isAuthenticated") === "true"
}

export function hasPermission(user: User | null, permissionId: string): boolean {
  if (!user) return false

  // Super admin has all permissions
  if (user.role === "super_admin") return true

  if (!user.permissions || !Array.isArray(user.permissions)) return false

  return user.permissions.some((p) => p.id === "all" || p.id === permissionId)
}

export function hasAnyPermission(user: User | null, permissionIds: string[]): boolean {
  if (!user) return false

  // Super admin has all permissions
  if (user.role === "super_admin") return true

  if (!permissionIds || !Array.isArray(permissionIds) || permissionIds.length === 0) return false
  if (!user.permissions || !Array.isArray(user.permissions)) return false

  const hasAllPermission = user.permissions.some((p) => p.id === "all")
  if (hasAllPermission) return true

  return permissionIds.some((permissionId) => user.permissions.some((p) => p.id === permissionId))
}

export function canAccessRoute(user: User | null, route: string): boolean {
  if (!user) return false

  // Super admin can access everything
  if (user.role === "super_admin") return true

  // Route-based access control
  const routePermissions: Record<string, string[]> = {
    "/dashboard": [],
    "/dashboard/contacts": ["manage_messages"],
    "/dashboard/users": ["manage_users"],
    "/dashboard/analytics": ["view_analytics"],
    "/dashboard/reports": ["view_analytics"],
    "/dashboard/logs": ["view_logs"],
    "/dashboard/settings": ["manage_users"],
  }

  const requiredPermissions = routePermissions[route] || []
  if (requiredPermissions.length === 0) return true

  return hasAnyPermission(user, requiredPermissions)
}

export function logAdminAction(
  userId: string,
  userName: string,
  action: string,
  resource: string,
  details: string,
): void {
  const log: AdminLog = {
    id: Date.now().toString(),
    userId,
    userName,
    action,
    resource,
    details,
    timestamp: new Date().toISOString(),
    ipAddress: "127.0.0.1", // In real app, get from request
    userAgent: navigator.userAgent,
  }

  // Store in localStorage (in real app, send to API)
  const existingLogs = getAdminLogs()
  const updatedLogs = [log, ...existingLogs].slice(0, 1000) // Keep last 1000 logs
  localStorage.setItem("adminLogs", JSON.stringify(updatedLogs))
}

export function getAdminLogs(): AdminLog[] {
  if (typeof window === "undefined") return []

  const logsStr = localStorage.getItem("adminLogs")
  return logsStr ? JSON.parse(logsStr) : []
}

export function clearAdminLogs(): void {
  const user = getAuthenticatedUser()
  if (user) {
    logAdminAction(user.id, user.name, "CLEAR_LOGS", "LOGS", "Admin logs cleared")
  }
  localStorage.removeItem("adminLogs")
}
