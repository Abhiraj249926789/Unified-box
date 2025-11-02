"use client"

import { FeatureShowcase } from "@/components/inbox/feature-showcase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MessageSquare, Users, Zap, TrendingUp } from "lucide-react"

export default function DashboardPage() {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome to Unified Inbox</h1>
        <p className="text-muted-foreground mt-2">Manage all your customer conversations in one place</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Conversations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">142</div>
            <p className="text-xs text-green-600 mt-1">+12% this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Contacts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89</div>
            <p className="text-xs text-green-600 mt-1">+8 this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Response Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2.3h</div>
            <p className="text-xs text-amber-600 mt-1">-15% improvement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Messages Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">438</div>
            <p className="text-xs text-green-600 mt-1">+22% vs yesterday</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Button variant="outline" className="h-auto flex-col items-start p-4 bg-transparent">
          <MessageSquare className="w-6 h-6 mb-2" />
          <span className="font-semibold">New Message</span>
          <span className="text-xs text-muted-foreground">Send to contact</span>
        </Button>

        <Button variant="outline" className="h-auto flex-col items-start p-4 bg-transparent">
          <Users className="w-6 h-6 mb-2" />
          <span className="font-semibold">Add Contact</span>
          <span className="text-xs text-muted-foreground">Import or create</span>
        </Button>

        <Button variant="outline" className="h-auto flex-col items-start p-4 bg-transparent">
          <Zap className="w-6 h-6 mb-2" />
          <span className="font-semibold">Create Automation</span>
          <span className="text-xs text-muted-foreground">Smart workflows</span>
        </Button>

        <Button variant="outline" className="h-auto flex-col items-start p-4 bg-transparent">
          <TrendingUp className="w-6 h-6 mb-2" />
          <span className="font-semibold">View Analytics</span>
          <span className="text-xs text-muted-foreground">Real-time metrics</span>
        </Button>
      </div>

      {/* Features */}
      <FeatureShowcase />
    </div>
  )
}
