"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { SettingsPage } from "@/components/settings-page"
import { PermissionGuard } from "@/components/permission-guard"

export default function Settings() {
  return (
    <DashboardLayout>
      <PermissionGuard permissions={["manage_users"]} resourceName="SETTINGS">
        <SettingsPage />
      </PermissionGuard>
    </DashboardLayout>
  )
}
