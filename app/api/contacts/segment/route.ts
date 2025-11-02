import { type NextRequest, NextResponse } from "next/server"

export interface ContactSegment {
  id: string
  name: string
  criteria: {
    status?: string
    channel?: string
    createdAfter?: string
    createdBefore?: string
    tags?: string[]
  }
  count?: number
}

export async function POST(request: NextRequest) {
  try {
    const { name, criteria, teamId } = await request.json()

    if (!name || !criteria || !teamId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // TODO: Save segment to database and calculate count
    const segment: ContactSegment = {
      id: Date.now().toString(),
      name,
      criteria,
      count: 0,
    }

    return NextResponse.json({
      success: true,
      segment,
    })
  } catch (error) {
    console.error("Error creating segment:", error)
    return NextResponse.json({ error: "Failed to create segment" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const teamId = request.nextUrl.searchParams.get("teamId")

    if (!teamId) {
      return NextResponse.json({ error: "teamId is required" }, { status: 400 })
    }

    // TODO: Fetch segments from database
    const segments: ContactSegment[] = [
      {
        id: "1",
        name: "Active Customers",
        criteria: { status: "ACTIVE" },
        count: 45,
      },
      {
        id: "2",
        name: "WhatsApp Users",
        criteria: { channel: "WHATSAPP" },
        count: 32,
      },
      {
        id: "3",
        name: "New This Month",
        criteria: { createdAfter: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
        count: 12,
      },
    ]

    return NextResponse.json({
      success: true,
      segments,
    })
  } catch (error) {
    console.error("Error fetching segments:", error)
    return NextResponse.json({ error: "Failed to fetch segments" }, { status: 500 })
  }
}
