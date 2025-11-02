import { type NextRequest, NextResponse } from "next/server"
import { CreateMessageSchema } from "@/lib/schemas"

/**
 * Send message across a channel
 * POST /api/messages/send
 *
 * Note: This is a demo implementation that works without database/Twilio.
 * For production, connect your database and Twilio integrations.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("[v0] Received message payload:", body)

    // Validate input
    const validation = CreateMessageSchema.safeParse(body)
    if (!validation.success) {
      console.log("[v0] Validation error:", validation.error.flatten())
      return NextResponse.json({ error: validation.error.flatten() }, { status: 400 })
    }

    const { threadId, body: messageBody, channel, attachments } = validation.data

    // In production with integrations, use the full implementation below
    console.log("[v0] Sending message in demo mode:", { threadId, channel, body: messageBody })

    // Simulate successful send
    const externalId = `twilio_${Date.now()}`

    const message = {
      id: `msg_${Date.now()}`,
      threadId,
      externalId,
      body: messageBody,
      channel,
      direction: "OUTBOUND",
      status: "SENT",
      createdAt: new Date(),
      attachments: attachments || [],
    }

    console.log("[v0] Message created successfully:", message.id)
    return NextResponse.json({ message })
  } catch (error) {
    console.error("[v0] Send message error:", error)
    return NextResponse.json({ error: "Failed to send message. Please check your integrations." }, { status: 500 })
  }
}

/**
 * Production implementation (requires DATABASE_URL and Twilio credentials)
 *
 * import { db } from "@/lib/db"
 * import { sendTwilioMessage } from "@/lib/twilio"
 *
 * export async function POST(request: NextRequest) {
 *   try {
 *     const body = await request.json()
 *     const validation = CreateMessageSchema.safeParse(body)
 *     if (!validation.success) {
 *       return NextResponse.json({ error: validation.error.flatten() }, { status: 400 })
 *     }
 *
 *     const { threadId, body: messageBody, channel, attachments } = validation.data
 *
 *     const thread = await db.thread.findUnique({
 *       where: { id: threadId },
 *       include: { contact: true },
 *     })
 *
 *     if (!thread) {
 *       return NextResponse.json({ error: "Thread not found" }, { status: 404 })
 *     }
 *
 *     const contact = thread.contact
 *     const phoneNumber = channel === "WHATSAPP" ? contact.whatsappPhone || contact.phone : contact.phone
 *
 *     if (!phoneNumber) {
 *       return NextResponse.json({ error: `No ${channel} phone number for contact` }, { status: 400 })
 *     }
 *
 *     let externalId: string
 *     try {
 *       externalId = await sendTwilioMessage({
 *         to: phoneNumber,
 *         body: messageBody,
 *         mediaUrls: attachments?.map((a) => a.url),
 *         channel: channel as "SMS" | "WHATSAPP",
 *       })
 *     } catch (error) {
 *       return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
 *     }
 *
 *     const message = await db.message.create({
 *       data: {
 *         threadId,
 *         contactId: contact.id,
 *         teamId: thread.teamId,
 *         body: messageBody,
 *         channel: channel as any,
 *         direction: "OUTBOUND",
 *         externalId,
 *         status: "SENT",
 *       },
 *     })
 *
 *     if (attachments && attachments.length > 0) {
 *       await Promise.all(
 *         attachments.map((attachment) =>
 *           db.attachment.create({
 *             data: {
 *               messageId: message.id,
 *               url: attachment.url,
 *               type: attachment.type,
 *               fileName: attachment.fileName,
 *             },
 *           }),
 *         ),
 *       )
 *     }
 *
 *     await db.thread.update({
 *       where: { id: threadId },
 *       data: { lastMessageAt: new Date() },
 *     })
 *
 *     return NextResponse.json({ message })
 *   } catch (error) {
 *     console.error("Send message error:", error)
 *     return NextResponse.json({ error: "Internal server error" }, { status: 500 })
 *   }
 * }
 */
