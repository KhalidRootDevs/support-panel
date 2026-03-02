"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { useState } from "react"
import { Download, FileText, BarChart3, Users, MessageSquare, Clock, CalendarIcon, Mail } from "lucide-react"

const reportTemplates = [
  {
    id: "daily-summary",
    name: "Daily Summary Report",
    description: "Daily overview of messages, responses, and performance metrics",
    icon: FileText,
    frequency: "Daily",
    lastGenerated: "2 hours ago",
    size: "2.3 MB",
  },
  {
    id: "weekly-performance",
    name: "Weekly Performance Report",
    description: "Comprehensive weekly analysis of support team performance",
    icon: BarChart3,
    frequency: "Weekly",
    lastGenerated: "1 day ago",
    size: "5.7 MB",
  },
  {
    id: "user-activity",
    name: "User Activity Report",
    description: "Detailed breakdown of super user activities and contributions",
    icon: Users,
    frequency: "Monthly",
    lastGenerated: "3 days ago",
    size: "1.8 MB",
  },
  {
    id: "message-analytics",
    name: "Message Analytics Report",
    description: "In-depth analysis of message patterns, subjects, and resolution times",
    icon: MessageSquare,
    frequency: "Monthly",
    lastGenerated: "5 days ago",
    size: "4.2 MB",
  },
  {
    id: "response-time",
    name: "Response Time Analysis",
    description: "Detailed analysis of response times across different categories",
    icon: Clock,
    frequency: "Weekly",
    lastGenerated: "2 days ago",
    size: "3.1 MB",
  },
  {
    id: "customer-satisfaction",
    name: "Customer Satisfaction Report",
    description: "Customer feedback analysis and satisfaction metrics",
    icon: Mail,
    frequency: "Monthly",
    lastGenerated: "1 week ago",
    size: "2.9 MB",
  },
]

const scheduledReports = [
  {
    id: "1",
    name: "Daily Operations Summary",
    schedule: "Daily at 9:00 AM",
    recipients: ["admin@company.com", "manager@company.com"],
    status: "active",
    nextRun: "Tomorrow at 9:00 AM",
  },
  {
    id: "2",
    name: "Weekly Performance Review",
    schedule: "Every Monday at 8:00 AM",
    recipients: ["ceo@company.com", "hr@company.com"],
    status: "active",
    nextRun: "Monday at 8:00 AM",
  },
  {
    id: "3",
    name: "Monthly Analytics Report",
    schedule: "1st of every month at 10:00 AM",
    recipients: ["analytics@company.com"],
    status: "paused",
    nextRun: "Paused",
  },
]

export function ReportsPage() {
  const [date, setDate] = useState<Date>()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-2">
            Generate and schedule comprehensive reports for your support operations
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
            </PopoverContent>
          </Popover>
          <Button>
            <Download className="mr-2 h-4 w-4" />
            Generate Custom Report
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reports Generated</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">247</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled Reports</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">Active schedules</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Exported</CardTitle>
            <Download className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1.2 GB</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recipients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">28</div>
            <p className="text-xs text-muted-foreground">Active subscribers</p>
          </CardContent>
        </Card>
      </div>

      {/* Report Templates */}
      <Card>
        <CardHeader>
          <CardTitle>Report Templates</CardTitle>
          <CardDescription>Pre-configured reports ready to generate or schedule</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reportTemplates.map((template) => (
              <Card key={template.id} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <template.icon className="h-8 w-8 text-primary" />
                    <Badge variant="outline">{template.frequency}</Badge>
                  </div>
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <CardDescription className="text-sm">{template.description}</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2 text-xs text-muted-foreground">
                    <div>Last generated: {template.lastGenerated}</div>
                    <div>Size: {template.size}</div>
                  </div>
                  <div className="flex space-x-2 mt-4">
                    <Button size="sm" className="flex-1">
                      Generate Now
                    </Button>
                    <Button size="sm" variant="outline">
                      Schedule
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Scheduled Reports */}
      <Card>
        <CardHeader>
          <CardTitle>Scheduled Reports</CardTitle>
          <CardDescription>Automatically generated reports sent to specified recipients</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {scheduledReports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <div className="font-medium">{report.name}</div>
                  <div className="text-sm text-muted-foreground">{report.schedule}</div>
                  <div className="text-xs text-muted-foreground">Recipients: {report.recipients.join(", ")}</div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <Badge variant={report.status === "active" ? "default" : "secondary"}>{report.status}</Badge>
                    <div className="text-xs text-muted-foreground mt-1">{report.nextRun}</div>
                  </div>
                  <div className="flex space-x-1">
                    <Button size="sm" variant="outline">
                      Edit
                    </Button>
                    <Button size="sm" variant="outline">
                      {report.status === "active" ? "Pause" : "Resume"}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
