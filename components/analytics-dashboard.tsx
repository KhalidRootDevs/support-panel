"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, MessageSquare, Clock, Users, CheckCircle, Download } from "lucide-react"

const chartData = [
  { name: "Jan", messages: 400, resolved: 380, pending: 20 },
  { name: "Feb", messages: 300, resolved: 290, pending: 10 },
  { name: "Mar", messages: 500, resolved: 470, pending: 30 },
  { name: "Apr", messages: 280, resolved: 260, pending: 20 },
  { name: "May", messages: 590, resolved: 550, pending: 40 },
  { name: "Jun", messages: 320, resolved: 300, pending: 20 },
]

const responseTimeData = [
  { time: "< 1 min", count: 45, percentage: 45 },
  { time: "1-5 min", count: 30, percentage: 30 },
  { time: "5-15 min", count: 15, percentage: 15 },
  { time: "15-60 min", count: 8, percentage: 8 },
  { time: "> 1 hour", count: 2, percentage: 2 },
]

const subjectAnalytics = [
  { subject: "Payment", count: 456, percentage: 32, trend: "up" },
  { subject: "Login", count: 324, percentage: 23, trend: "down" },
  { subject: "Streaming", count: 289, percentage: 20, trend: "up" },
  { subject: "Others", count: 178, percentage: 13, trend: "stable" },
  { subject: "Technical", count: 167, percentage: 12, trend: "up" },
]

export function AnalyticsDashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Detailed insights and performance metrics for your support operations
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select defaultValue="30">
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,847</div>
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-green-500">+12.5%</span>
              <span>from last month</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolution Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.2%</div>
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-green-500">+2.1%</span>
              <span>from last month</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3.6 min</div>
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <TrendingDown className="h-3 w-3 text-green-500" />
              <span className="text-green-500">-0.8 min</span>
              <span>from last month</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customer Satisfaction</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.8/5</div>
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-green-500">+0.2</span>
              <span>from last month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Response Time Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Response Time Distribution</CardTitle>
            <CardDescription>How quickly messages are being responded to</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {responseTimeData.map((item) => (
                <div key={item.time} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{item.time}</span>
                    <span className="text-muted-foreground">{item.count} messages</span>
                  </div>
                  <Progress value={item.percentage} className="h-2" />
                  <div className="text-xs text-muted-foreground text-right">{item.percentage}%</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Subject Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Messages by Subject</CardTitle>
            <CardDescription>Most common support topics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {subjectAnalytics.map((item) => (
                <div key={item.subject} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                    <span className="font-medium">{item.subject}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">{item.count}</span>
                    <Badge variant="secondary">{item.percentage}%</Badge>
                    {item.trend === "up" && <TrendingUp className="h-3 w-3 text-green-500" />}
                    {item.trend === "down" && <TrendingDown className="h-3 w-3 text-red-500" />}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Message Trends</CardTitle>
          <CardDescription>Message volume and resolution trends over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span>Total Messages</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>Resolved</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span>Pending</span>
              </div>
            </div>
            <div className="grid grid-cols-6 gap-4">
              {chartData.map((month) => (
                <div key={month.name} className="space-y-2">
                  <div className="text-xs font-medium text-center">{month.name}</div>
                  <div className="space-y-1">
                    <div className="h-20 bg-muted rounded flex flex-col justify-end p-1">
                      <div
                        className="bg-blue-500 rounded-sm"
                        style={{ height: `${(month.messages / 600) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-center text-muted-foreground">{month.messages}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
