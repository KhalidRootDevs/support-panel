import { type User, hasAnyPermission } from "./auth"

export interface NavigationItem {
  title: string
  url: string
  icon: any
  permissions?: string[]
  roles?: string[]
}

export function filterNavigationByPermissions(items: NavigationItem[], user: User | null): NavigationItem[] {
  if (!items || !Array.isArray(items)) return []
  if (!user) return []

  if (user.role === "super_admin") return items

  return items.filter((item) => {
    // If no permissions specified, allow access
    if (!item.permissions && !item.roles) return true

    // Check role-based access
    if (item.roles && !item.roles.includes(user.role)) return false

    // Check permission-based access
    if (item.permissions && !hasAnyPermission(user, item.permissions)) return false

    return true
  })
}

export function canPerformAction(user: User | null, action: string, resource?: string): boolean {
  if (!user) return false

  if (user.role === "super_admin") return true

  if (!action) return false

  // Action-based permission mapping
  const actionPermissions: Record<string, string[]> = {
    view_messages: ["manage_messages"],
    edit_message: ["manage_messages"],
    delete_message: ["manage_messages"],
    reply_message: ["manage_messages"],
    view_analytics: ["view_analytics"],
    view_reports: ["view_analytics"],
    manage_users: ["manage_users"],
    view_logs: ["view_logs"],
    system_settings: ["manage_users"],
    export_data: ["manage_users"],
    system_maintenance: ["manage_users"],
    audit_logs: ["view_logs"],
    security_settings: ["manage_users"],
  }

  const requiredPermissions = actionPermissions[action] || []
  return hasAnyPermission(user, requiredPermissions)
}

export const ACTION_LABELS: Record<string, string> = {
  LOGIN: "Logged In",
  LOGOUT: "Logged Out",
  VIEW_MESSAGE: "Viewed Message",
  EDIT_MESSAGE: "Edited Message",
  DELETE_MESSAGE: "Deleted Message",
  REPLY_MESSAGE: "Replied to Message",
  MARK_READ: "Marked as Read",
  MARK_UNREAD: "Marked as Unread",
  MARK_RESOLVED: "Marked as Resolved",
  CREATE_USER: "Created User",
  EDIT_USER: "Edited User",
  DELETE_USER: "Deleted User",
  CHANGE_USER_STATUS: "Changed User Status",
  VIEW_ANALYTICS: "Viewed Analytics",
  EXPORT_REPORT: "Exported Report",
  CLEAR_LOGS: "Cleared Logs",
  CHANGE_SETTINGS: "Changed Settings",
}
