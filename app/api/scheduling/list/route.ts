import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

/**
 * Get scheduled messages for a team
 * GET /api/scheduling/list?teamId=...
 */
export async function GET(request: NextRequest) {
  try {
    const teamId = request.nextUrl.searchParams.get("teamId")
    if (!teamId) {
      return NextResponse.json({ error: "teamId is required" }, { status: 400 })
    }

    const scheduled = await db.scheduledMessage.findMany({
      where: {
        teamId,
        status: "PENDING",
      },
      orderBy: {
        scheduledFor: "asc",
      },
    })

    return NextResponse.json(scheduled)
  } catch (error) {
    console.error("List scheduled error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
