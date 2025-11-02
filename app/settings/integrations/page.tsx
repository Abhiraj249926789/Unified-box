"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Mail, Phone, Facebook, Twitter, RefreshCw, Loader2 } from "lucide-react"

interface Integration {
  id: string
  name: string
  description: string
  configured: boolean
  envVars: string[]
}

const iconMap = {
  twilio: Phone,
  resend: Mail,
  facebook: Facebook,
  twitter: Twitter,
  hubspot: RefreshCw,
}

export default function IntegrationsPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchIntegrationStatus()
  }, [])

  async function fetchIntegrationStatus() {
    try {
      const response = await fetch("/api/settings/integrations/status")
      const data = await response.json()
      setIntegrations(data.integrations || [])
    } catch (error) {
      console.error("Error fetching integrations:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Integrations</h1>
        <p className="text-muted-foreground mt-2">Connect your messaging and CRM platforms</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid gap-4">
          {integrations.map((integration) => {
            const Icon = iconMap[integration.id as keyof typeof iconMap] || Mail
            const isExpanded = expandedId === integration.id

            return (
              <Card key={integration.id}>
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : integration.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <CardTitle className="text-lg">{integration.name}</CardTitle>
                        <CardDescription>{integration.description}</CardDescription>
                      </div>
                    </div>
                    <Badge variant={integration.configured ? "default" : "secondary"}>
                      {integration.configured ? "Connected" : "Not Connected"}
                    </Badge>
                  </div>
                </CardHeader>

                {isExpanded && (
                  <CardContent className="space-y-4 border-t pt-4">
                    <div className="space-y-3">
                      <p className="text-sm font-medium">Required Environment Variables:</p>
                      {integration.envVars.map((envVar) => (
                        <Input key={envVar} placeholder={envVar} type="password" disabled className="text-xs" />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Set these environment variables in the Vercel project settings to enable this integration.
                    </p>
                    <Button className="w-full">Configure Integration</Button>
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
