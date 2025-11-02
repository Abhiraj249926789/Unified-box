import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { subDays, startOfYear } from "date-fns"

/**
 * Get analytics summary for a team
 * GET /api/analytics/summary?teamId=...&timeRange=7d&channel=all
 */
export async function GET(request: NextRequest) {
  try {
    const teamId = request.nextUrl.searchParams.get("teamId")
    const timeRange = request.nextUrl.searchParams.get("timeRange") || "7d"
    const channel = request.nextUrl.searchParams.get("channel")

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
        startDate = startOfYear(now)
        break
    }

    const whereClause = {
      teamId,
      createdAt: {
        gte: startDate,
        lte: now,
      },
      ...(channel && channel !== "all" ? { channel: channel.toUpperCase() as any } : {}),
    }

    // Get message counts by status
    const messageStats = await db.message.groupBy({
      by: ["status"],
      where: whereClause,
      _count: {
        id: true,
      },
    })

    // Get channel distribution
    const channelStats = await db.message.groupBy({
      by: ["channel"],
      where: {
        teamId,
        createdAt: {
          gte: startDate,
          lte: now,
        },
      },
      _count: {
        id: true,
      },
    })

    // Get total counts
    const totalMessages = await db.message.count({ where: whereClause })
    const deliveredMessages = await db.message.count({
      where: { ...whereClause, status: "DELIVERED" },
    })
    const readMessages = await db.message.count({
      where: { ...whereClause, status: "READ" },
    })
    const failedMessages = await db.message.count({
      where: { ...whereClause, status: "FAILED" },
    })

    const deliveryRate = totalMessages > 0 ? ((deliveredMessages / totalMessages) * 100).toFixed(1) : "0"
    const readRate = totalMessages > 0 ? ((readMessages / totalMessages) * 100).toFixed(1) : "0"

    // Get message volume by day
    const dailyData = await db.message.groupBy({
      by: ["createdAt"],
      where: {
        teamId,
        createdAt: {
          gte: startDate,
          lte: now,
        },
      },
      _count: {
        id: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    })

    // Get average response time for inbound messages that have replies
    const responseMetrics = await db.message.findMany({
      where: {
        teamId,
        direction: "INBOUND",
        createdAt: { gte: startDate, lte: now },
      },
      select: {
        id: true,
        createdAt: true,
        threadId: true,
      },
      take: 100,
    })

    let avgResponseTime = 0
    if (responseMetrics.length > 0) {
      // Find average time to reply for inbound messages
      const responseTimes: number[] = []
      for (const inbound of responseMetrics) {
        const reply = await db.message.findFirst({
          where: {
            threadId: inbound.threadId,
            direction: "OUTBOUND",
            createdAt: { gt: inbound.createdAt },
          },
          orderBy: { createdAt: "asc" },
        })
        if (reply) {
          const diffMs = reply.createdAt.getTime() - inbound.createdAt.getTime()
          responseTimes.push(diffMs)
        }
      }
      if (responseTimes.length > 0) {
        avgResponseTime = Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length / 60000)
      }
    }

    const topContacts = await db.message.groupBy({
      by: ["contactId"],
      where: whereClause,
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: "desc",
        },
      },
      take: 5,
    })

    const topContactsWithNames = await Promise.all(
      topContacts.map(async (tc) => {
        const contact = await db.contact.findUnique({
          where: { id: tc.contactId },
          select: { firstName: true, lastName: true, id: true },
        })
        return {
          contactId: tc.contactId,
          name: contact ? `${contact.firstName || ""} ${contact.lastName || ""}`.trim() : 'Unknown" : "Unknown',
          messageCount: tc._count.id,
        }
      }),
    )

    return NextResponse.json({
      totalMessages,
      deliveredMessages,
      readMessages,
      failedMessages,
      deliveryRate: `${deliveryRate}%`,
      readRate: `${readRate}%`,
      avgResponseTime: `${avgResponseTime}m`,
      messageStats,
      channelStats,
      topContacts: topContactsWithNames,
    })
  } catch (error) {
    console.error("[v0] Analytics summary error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
