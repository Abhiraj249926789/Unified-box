import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { subDays, startOfDay, endOfDay, eachDayOfInterval, format } from "date-fns"

/**
 * Get daily message volume data for charts
 * GET /api/analytics/daily-volume?teamId=...&timeRange=7d
 */
export async function GET(request: NextRequest) {
  try {
    const teamId = request.nextUrl.searchParams.get("teamId")
    const timeRange = request.nextUrl.searchParams.get("timeRange") || "7d"

    if (!teamId) {
      return NextResponse.json({ error: "teamId is required" }, { status: 400 })
    }

    const now = new Date()
    let startDate = new Date()

    switch (timeRange) {
      case "7d":
        startDate = subDays(now, 7)
        break
      case "30d":
        startDate = subDays(now, 30)
        break
      case "90d":
        startDate = subDays(now, 90)
        break
    }

    const days = eachDayOfInterval({ start: startDate, end: now })
    const volumeData = await Promise.all(
      days.map(async (day) => {
        const dayStart = startOfDay(day)
        const dayEnd = endOfDay(day)

        const channels = ["SMS", "WHATSAPP", "EMAIL", "TWITTER", "FACEBOOK", "INTERNAL"]
        const volumeByChannel: Record<string, number> = {}

        for (const ch of channels) {
          volumeByChannel[ch.toLowerCase()] = await db.message.count({
            where: {
              teamId,
              channel: ch as any,
              createdAt: { gte: dayStart, lte: dayEnd },
            },
          })
        }

        return {
          date: format(day, "EEE"),
          ...volumeByChannel,
        }
      }),
    )

    return NextResponse.json(volumeData)
  } catch (error) {
    console.error("[v0] Daily volume error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
