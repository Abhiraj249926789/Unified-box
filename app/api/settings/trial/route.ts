import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    success: true,
    trial: {
      isActive: true,
      daysRemaining: 14,
      phoneNumber: "+1 (415) 555-0100",
      messagesUsed: 342,
      messagesLimit: 1000,
      features: {
        multiChannel: true,
        teamCollaboration: true,
        automation: true,
        analytics: true,
        auditLogs: true,
      },
    },
  })
}
