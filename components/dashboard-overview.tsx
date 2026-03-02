"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  MessageSquare,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Calendar,
  Globe,
} from "lucide-react"
import Link from "next/link"

const stats = [
  {
    title: "Total Messages",
    value: "2,847",
    change: "+12.5%",
    trend: "up",
    icon: MessageSquare,
    description: "Total contact messages received",
  },
  {
    title: "Pending Messages",
    value: "156",
    change: "-8.2%",
    trend: "down",
    icon: Clock,
    description: "Messages awaiting response",
  },
  {
    title: "Resolved Today",
    value: "89",
    change: "+23.1%",
    trend: "up",
    icon: CheckCircle,
    description: "Messages resolved in last 24h",
  },
  {
    title: "Active Users",
    value: "12",
    change: "+2",
    trend: "up",
    icon: Users,
    description: "Super users currently online",
  },
]

const recentMessages = [
  {
    id: 1,
    subject: "Payment Issue",
    sender: "john.doe@example.com",
    panel: "E-commerce Site",
    status: "pending",
    time: "2 minutes ago",
    priority: "high",
  },
  {
    id: 2,
    subject: "Login Problem",
    sender: "jane.smith@example.com",
    panel: "Main Website",
    status: "in-progress",
    time: "15 minutes ago",
    priority: "medium",
  },
  {
    id: 3,
    subject: "Feature Request",
    sender: "mike.wilson@example.com",
    panel: "Mobile App",
    status: "resolved",
    time: "1 hour ago",
    priority: "low",
  },
]

const panelStats = [
  { name: "Main Website", messages: 1247, percentage: 44 },
  { name: "E-commerce Site", messages: 892, percentage: 31 },
  { name: "Mobile App", messages: 456, percentage: 16 },
  { name: "Support Portal", messages: 252, percentage: 9 },
]

export function DashboardOverview() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard Overview</h1>
          <p className="text-muted-foreground mt-2">Monitor your support operations across all panels</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            Last 30 days
          </Badge>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                {stat.trend === "up" ? (
                  <TrendingUp className="h-3 w-3 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-500" />
                )}
                <span className={stat.trend === "up" ? "text-green-500" : "text-red-500"}>{stat.change}</span>
                <span>from last month</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Messages */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Messages</CardTitle>
                <CardDescription>Latest contact messages from all panels</CardDescription>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/contacts">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentMessages.map((message) => (
                <div key={message.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      {message.priority === "high" && <AlertCircle className="h-4 w-4 text-red-500" />}
                      {message.priority === "medium" && <Clock className="h-4 w-4 text-yellow-500" />}
                      {message.priority === "low" && <CheckCircle className="h-4 w-4 text-green-500" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">{message.subject}</p>
                      <p className="text-xs text-muted-foreground">{message.sender}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {message.panel}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{message.time}</span>
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant={
                      message.status === "resolved"
                        ? "default"
                        : message.status === "in-progress"
                          ? "secondary"
                          : "destructive"
                    }
                  >
                    {message.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Panel Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Messages by Panel</CardTitle>
            <CardDescription>Distribution of messages across different panels</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {panelStats.map((panel) => (
                <div key={panel.name} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{panel.name}</span>
                    </div>
                    <span className="text-muted-foreground">{panel.messages}</span>
                  </div>
                  <Progress value={panel.percentage} className="h-2" />
                  <div className="text-xs text-muted-foreground text-right">{panel.percentage}% of total</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common administrative tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Button asChild variant="outline" className="h-20 flex-col bg-transparent">
              <Link href="/dashboard/contacts">
                <MessageSquare className="h-6 w-6 mb-2" />
                <span>Manage Messages</span>
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col bg-transparent">
              <Link href="/dashboard/users">
                <Users className="h-6 w-6 mb-2" />
                <span>User Management</span>
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col bg-transparent">
              <Link href="/dashboard/analytics">
                <TrendingUp className="h-6 w-6 mb-2" />
                <span>View Analytics</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
