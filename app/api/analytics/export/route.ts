import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { subDays } from "date-fns"

/**
 * Export analytics data as CSV
 * GET /api/analytics/export?teamId=...&timeRange=7d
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
      case "year":
        startDate = new Date(now.getFullYear(), 0, 1)
        break
    }

    const messages = await db.message.findMany({
      where: {
        teamId,
        createdAt: { gte: startDate, lte: now },
      },
      include: {
        contact: {
          select: { firstName: true, lastName: true, email: true, phone: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    const headers = ["Date", "Contact", "Channel", "Direction", "Status", "Message Body"]
    const rows = messages.map((msg) => [
      msg.createdAt.toISOString(),
      `${msg.contact?.firstName || ""} ${msg.contact?.lastName || ""}`.trim(),
      msg.channel,
      msg.direction,
      msg.status,
      msg.body.replace(/"/g, '""'), // Escape quotes for CSV
    ])

    // Construct CSV
    const csv = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n")

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="analytics-${Date.now()}.csv"`,
      },
    })
  } catch (error) {
    console.error("[v0] Analytics export error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
