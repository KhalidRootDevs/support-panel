"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"
import { PermissionGuard } from "@/components/permission-guard"

export default function AnalyticsPage() {
  return (
    <DashboardLayout>
      <PermissionGuard permissions={["view_analytics"]} resourceName="ANALYTICS">
        <AnalyticsDashboard />
      </PermissionGuard>
    </DashboardLayout>
  )
}
