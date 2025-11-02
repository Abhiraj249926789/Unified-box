import { NextResponse } from "next/server"

const defaultTemplates = [
  {
    id: "1",
    name: "Welcome Message",
    channel: "SMS",
    body: "Hi {name}, thanks for connecting with us! We're here to help.",
  },
  {
    id: "2",
    name: "Appointment Reminder",
    channel: "SMS",
    body: "Hi {name}, this is a reminder about your appointment on {date} at {time}.",
  },
  {
    id: "3",
    name: "Follow-up",
    channel: "EMAIL",
    body: "Hi {name},\n\nFollowing up on our conversation.\n\nBest regards",
  },
  {
    id: "4",
    name: "Order Confirmation",
    channel: "SMS",
    body: "Hi {name}, your order #{orderId} has been confirmed. Tracking: {trackingUrl}",
  },
]

export async function GET() {
  try {
    // TODO: Fetch from database when templates table is added
    return NextResponse.json({
      success: true,
      templates: defaultTemplates,
    })
  } catch (error) {
    console.error("Error fetching templates:", error)
    return NextResponse.json({ error: "Failed to fetch templates" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { name, channel, body } = await request.json()

    if (!name || !channel || !body) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // TODO: Save template to database
    const newTemplate = {
      id: Date.now().toString(),
      name,
      channel,
      body,
    }

    return NextResponse.json({
      success: true,
      template: newTemplate,
    })
  } catch (error) {
    console.error("Error creating template:", error)
    return NextResponse.json({ error: "Failed to create template" }, { status: 500 })
  }
}
