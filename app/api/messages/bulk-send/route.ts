import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { contactIds, body, channel, templateVars, teamId } = await request.json()

    if (!contactIds || !body || !channel || !teamId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (contactIds.length === 0) {
      return NextResponse.json({ error: "No contacts selected" }, { status: 400 })
    }

    // Limit bulk send to 100 per request to prevent abuse
    if (contactIds.length > 100) {
      return NextResponse.json({ error: "Maximum 100 contacts per bulk send" }, { status: 400 })
    }

    // TODO: Create messages for each contact
    const messages = contactIds.map((contactId: string, index: number) => ({
      id: `bulk-${Date.now()}-${index}`,
      contactId,
      body,
      channel,
      status: "pending",
      createdAt: new Date().toISOString(),
    }))

    return NextResponse.json({
      success: true,
      messageCount: messages.length,
      messages,
    })
  } catch (error) {
    console.error("Error bulk sending messages:", error)
    return NextResponse.json({ error: "Failed to bulk send messages" }, { status: 500 })
  }
}
