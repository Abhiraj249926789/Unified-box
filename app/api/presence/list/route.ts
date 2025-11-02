import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

/**
 * Get active presence for a team
 * GET /api/presence/list?teamId=...
 */
export async function GET(request: NextRequest) {
  try {
    const teamId = request.nextUrl.searchParams.get("teamId")
    const threadId = request.nextUrl.searchParams.get("threadId")

    if (!teamId) {
      return NextResponse.json({ error: "teamId is required" }, { status: 400 })
    }

    // Get presence from last 5 minutes
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)

    const presence = await db.presenceUpdate.findMany({
      where: {
        user: {
          teamId,
        },
        createdAt: {
          gte: fiveMinutesAgo,
        },
        ...(threadId ? { targetId: threadId } : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(presence)
  } catch (error) {
    console.error("List presence error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
