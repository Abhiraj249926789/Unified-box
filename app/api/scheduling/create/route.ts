import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

/**
 * Create a scheduled message
 * POST /api/scheduling/create
 */
export async function POST(request: NextRequest) {
  try {
    const { threadId, contactId, body, channel, scheduledFor, teamId } = await request.json()

    if (!scheduledFor) {
      return NextResponse.json({ error: "scheduledFor is required" }, { status: 400 })
    }

    const scheduledDate = new Date(scheduledFor)
    if (scheduledDate < new Date()) {
      return NextResponse.json({ error: "Scheduled time must be in the future" }, { status: 400 })
    }

    const scheduledMessage = await db.scheduledMessage.create({
      data: {
        threadId,
        contactId,
        teamId,
        body,
        channel: channel as any,
        scheduledFor: scheduledDate,
        status: "PENDING",
      },
    })

    return NextResponse.json(scheduledMessage)
  } catch (error) {
    console.error("Schedule message error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
