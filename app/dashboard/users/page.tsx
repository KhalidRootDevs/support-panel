"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { SuperUserManagement } from "@/components/super-user-management"
import { PermissionGuard } from "@/components/permission-guard"

export default function UsersPage() {
  return (
    <DashboardLayout>
      <PermissionGuard permissions={["manage_users"]} resourceName="USER_MANAGEMENT">
        <SuperUserManagement />
      </PermissionGuard>
    </DashboardLayout>
  )
}
