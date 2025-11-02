import { type NextRequest, NextResponse } from "next/server"

export interface Automation {
  id: string
  name: string
  trigger: string
  condition?: Record<string, any>
  action: string
  active: boolean
  createdAt: string
}

export async function POST(request: NextRequest) {
  try {
    const { name, trigger, condition, action, teamId } = await request.json()

    if (!name || !trigger || !action || !teamId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // TODO: Save automation to database
    const automation: Automation = {
      id: Date.now().toString(),
      name,
      trigger,
      condition,
      action,
      active: true,
      createdAt: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      automation,
    })
  } catch (error) {
    console.error("Error creating automation:", error)
    return NextResponse.json({ error: "Failed to create automation" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const teamId = request.nextUrl.searchParams.get("teamId")

    if (!teamId) {
      return NextResponse.json({ error: "teamId is required" }, { status: 400 })
    }

    // TODO: Fetch automations from database
    const automations: Automation[] = [
      {
        id: "1",
        name: "Welcome Message",
        trigger: "new_contact",
        action: "send_message",
        active: true,
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "2",
        name: "Auto Reply",
        trigger: "message_received",
        condition: { keyword: "hours" },
        action: "send_message",
        active: true,
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ]

    return NextResponse.json({
      success: true,
      automations,
    })
  } catch (error) {
    console.error("Error fetching automations:", error)
    return NextResponse.json({ error: "Failed to fetch automations" }, { status: 500 })
  }
}
