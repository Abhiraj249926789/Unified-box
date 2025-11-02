import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

/**
 * Update user presence (for real-time collaboration)
 * POST /api/presence/update
 */
export async function POST(request: NextRequest) {
  try {
    const { userId, action, targetId } = await request.json()

    const presence = await db.presenceUpdate.create({
      data: {
        userId,
        action,
        targetId,
      },
    })

    // In production, this would broadcast via WebSocket to other team members
    // For now, just store the presence data

    return NextResponse.json(presence)
  } catch (error) {
    console.error("Presence update error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
