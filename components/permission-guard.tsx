"use client"

import type React from "react"
import { useMemo } from "react"
import { useRouter } from "next/navigation"
import { getAuthenticatedUser, hasAnyPermission, logAdminAction } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, AlertTriangle, ArrowLeft } from "lucide-react"

interface PermissionGuardProps {
  children: React.ReactNode
  permissions?: string[]
  roles?: string[]
  fallback?: React.ReactNode
  redirectTo?: string
  logAccess?: boolean
  resourceName?: string
}

export function PermissionGuard({
  children,
  permissions = [],
  roles = [],
  fallback,
  redirectTo = "/dashboard",
  logAccess = true,
  resourceName = "PAGE",
}: PermissionGuardProps) {
  const router = useRouter()

  const authState = useMemo(() => {
    const user = getAuthenticatedUser()

    // Not authenticated
    if (!user) {
      return { type: "unauthenticated" as const, user: null, hasAccess: false }
    }

    // Super admin has all access
    if (user.role === "super_admin") {
      // Log access for super admin
      if (logAccess) {
        logAdminAction(
          user.id,
          user.name,
          "ACCESS_GRANTED",
          resourceName,
          `Super admin access granted to ${resourceName}`,
        )
      }
      return { type: "authorized" as const, user, hasAccess: true }
    }

    // Check role-based access
    if (roles.length > 0 && !roles.includes(user.role)) {
      // Log denied access
      if (logAccess) {
        logAdminAction(
          user.id,
          user.name,
          "ACCESS_DENIED",
          resourceName,
          `Access denied to ${resourceName} - insufficient role`,
        )
      }
      return { type: "unauthorized" as const, user, hasAccess: false }
    }

    // Check permission-based access
    if (permissions.length > 0 && !hasAnyPermission(user, permissions)) {
      // Log denied access
      if (logAccess) {
        logAdminAction(
          user.id,
          user.name,
          "ACCESS_DENIED",
          resourceName,
          `Access denied to ${resourceName} - insufficient permissions`,
        )
      }
      return { type: "unauthorized" as const, user, hasAccess: false }
    }

    // Access granted
    if (logAccess) {
      logAdminAction(user.id, user.name, "ACCESS_GRANTED", resourceName, `Access granted to ${resourceName}`)
    }
    return { type: "authorized" as const, user, hasAccess: true }
  }, [permissions, roles, logAccess, resourceName])

  // Handle unauthenticated state
  if (authState.type === "unauthenticated") {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please log in to access this page</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => router.push("/")} variant="default">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Handle unauthorized state
  if (authState.type === "unauthorized") {
    if (fallback) {
      return <>{fallback}</>
    }

    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              You don't have the required permissions to access this page.
              {permissions.length > 0 && (
                <div className="mt-2 text-sm">Required permissions: {permissions.join(", ")}</div>
              )}
              {roles.length > 0 && <div className="mt-2 text-sm">Required roles: {roles.join(", ")}</div>}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => router.push(redirectTo)} variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Authorized - render children
  return <>{children}</>
}
