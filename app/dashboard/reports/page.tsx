"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { ReportsPage } from "@/components/reports-page"
import { PermissionGuard } from "@/components/permission-guard"

export default function Reports() {
  return (
    <DashboardLayout>
      <PermissionGuard permissions={["view_analytics"]} resourceName="REPORTS">
        <ReportsPage />
      </PermissionGuard>
    </DashboardLayout>
  )
}
