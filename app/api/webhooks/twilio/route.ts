import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { validateTwilioSignature, parseTwilioWebhook, type TwilioWebhookPayload } from "@/lib/twilio"

/**
 * Handle incoming SMS/WhatsApp messages from Twilio
 * Webhook endpoint: POST /api/webhooks/twilio
 */
export async function POST(request: NextRequest) {
  try {
    // Validate signature
    const signature = request.headers.get("x-twilio-signature") || ""
    const url = `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/twilio`

    // Parse form data
    const formData = await request.formData()
    const params = Object.fromEntries(formData)

    if (!validateTwilioSignature(url, params as Record<string, string>, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
    }

    const webhook = parseTwilioWebhook(params as unknown as TwilioWebhookPayload)

    // Determine channel type
    const channel = webhook.from.startsWith("whatsapp:") ? "WHATSAPP" : "SMS"

    // Extract phone numbers (remove whatsapp: prefix if present)
    const fromPhone = webhook.from.replace("whatsapp:", "")
    const toPhone = webhook.to.replace("whatsapp:", "")

    // Find or create contact
    let contact = await db.contact.findFirst({
      where: {
        OR: [{ phone: fromPhone }, { whatsappPhone: fromPhone }],
      },
    })

    if (!contact) {
      // For now, create with default team - TODO: implement team detection
      contact = await db.contact.create({
        data: {
          phone: channel === "SMS" ? fromPhone : undefined,
          whatsappPhone: channel === "WHATSAPP" ? fromPhone : undefined,
          teamId: process.env.DEFAULT_TEAM_ID || "default-team",
        },
      })
    }

    // Find or create thread
    let thread = await db.thread.findUnique({
      where: {
        contactId_teamId: {
          contactId: contact.id,
          teamId: contact.teamId,
        },
      },
    })

    if (!thread) {
      thread = await db.thread.create({
        data: {
          contactId: contact.id,
          teamId: contact.teamId,
          channels: [channel],
        },
      })
    } else if (!thread.channels.includes(channel)) {
      // Add new channel to existing thread
      await db.thread.update({
        where: { id: thread.id },
        data: {
          channels: [...thread.channels, channel],
        },
      })
    }

    // Create message record
    const message = await db.message.create({
      data: {
        threadId: thread.id,
        contactId: contact.id,
        teamId: contact.teamId,
        body: webhook.body,
        channel: channel as any,
        direction: "INBOUND",
        externalId: webhook.externalId,
        status: "DELIVERED",
      },
    })

    // Create attachments if media was included
    if (webhook.mediaUrls.length > 0) {
      await Promise.all(
        webhook.mediaUrls.map((url) =>
          db.attachment.create({
            data: {
              messageId: message.id,
              url,
              type: "image", // TODO: detect type properly
            },
          }),
        ),
      )
    }

    // Update thread metadata
    await db.thread.update({
      where: { id: thread.id },
      data: {
        lastMessageAt: new Date(),
        unreadCount: {
          increment: 1,
        },
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Twilio webhook error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
