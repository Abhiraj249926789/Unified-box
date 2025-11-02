import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

/**
 * Update message delivery status from Twilio
 * POST /api/messages/status
 */
export async function POST(request: NextRequest) {
  try {
    const { messageSid, status } = await request.json()

    // Map Twilio status to our status
    const statusMap: Record<string, string> = {
      queued: "PENDING",
      sending: "SENT",
      sent: "DELIVERED",
      failed: "FAILED",
      delivered: "DELIVERED",
      undelivered: "FAILED",
      received: "DELIVERED",
      read: "READ",
    }

    const ourStatus = statusMap[status.toLowerCase()] || "PENDING"

    // Update message
    const message = await db.message.updateMany({
      where: { externalId: messageSid },
      data: { status: ourStatus as any },
    })

    if (ourStatus === "FAILED") {
      // Log error for monitoring
      console.error(`Message delivery failed: ${messageSid}`)
    }

    return NextResponse.json({ updated: message.count })
  } catch (error) {
    console.error("Status update error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
