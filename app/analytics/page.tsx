"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AnalyticsDashboard } from "@/components/analytics/dashboard"
import { MetricsGrid } from "@/components/analytics/metrics-grid"
import { DownloadIcon, Calendar } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("7d")
  const [channel, setChannel] = useState("all")
  const { user } = useAuth()

  const handleExport = async () => {
    try {
      if (!user?.teamId) return

      const response = await fetch(`/api/analytics/export?teamId=${user.teamId}&timeRange=${timeRange}`)
      if (!response.ok) throw new Error("Export failed")

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `analytics-${Date.now()}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error("[v0] Export error:", error)
    }
  }

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="h-16 border-b border-border bg-card px-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <Button onClick={handleExport} variant="outline" className="gap-2 bg-transparent">
          <DownloadIcon className="w-4 h-4" />
          Export Report
        </Button>
      </div>

      {/* Filters */}
      <div className="border-b border-border bg-card px-6 py-4 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="year">This year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Select value={channel} onValueChange={setChannel}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by channel" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Channels</SelectItem>
            <SelectItem value="SMS">SMS</SelectItem>
            <SelectItem value="WHATSAPP">WhatsApp</SelectItem>
            <SelectItem value="EMAIL">Email</SelectItem>
            <SelectItem value="TWITTER">Twitter</SelectItem>
            <SelectItem value="FACEBOOK">Facebook</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6 space-y-6">
        {/* Key metrics */}
        <MetricsGrid timeRange={timeRange} channel={channel} />

        {/* Charts */}
        <AnalyticsDashboard timeRange={timeRange} channel={channel} />
      </div>
    </div>
  )
}
