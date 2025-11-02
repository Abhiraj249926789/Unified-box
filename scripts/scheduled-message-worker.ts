/**
 * Worker to process scheduled messages at their scheduled time
 * Should be run as a cron job or background worker
 * Run periodically (every minute recommended)
 */

import { db } from "@/lib/db"
import { sendTwilioMessage } from "@/lib/twilio"

export async function processScheduledMessages() {
  const now = new Date()

  // Find messages that are ready to send
  const readyMessages = await db.scheduledMessage.findMany({
    where: {
      status: "PENDING",
      scheduledFor: {
        lte: now,
      },
    },
    include: {
      thread: {
        include: {
          contact: true,
        },
      },
    },
  })

  console.log(`[ScheduledMessages] Processing ${readyMessages.length} messages`)

  for (const scheduled of readyMessages) {
    try {
      const contact = scheduled.thread.contact
      const phoneNumber = scheduled.channel === "WHATSAPP" ? contact.whatsappPhone || contact.phone : contact.phone

      if (!phoneNumber) {
        console.error(`[ScheduledMessages] No phone for contact ${contact.id}`)
        continue
      }

      // Send message
      const externalId = await sendTwilioMessage({
        to: phoneNumber,
        body: scheduled.body,
        channel: scheduled.channel as "SMS" | "WHATSAPP",
      })

      // Create message record
      await db.message.create({
        data: {
          threadId: scheduled.threadId,
          contactId: contact.id,
          teamId: scheduled.teamId,
          body: scheduled.body,
          channel: scheduled.channel as any,
          direction: "OUTBOUND",
          externalId,
          status: "SENT",
        },
      })

      // Mark scheduled message as sent
      await db.scheduledMessage.update({
        where: { id: scheduled.id },
        data: { status: "SENT" },
      })

      console.log(`[ScheduledMessages] Sent ${scheduled.id}`)
    } catch (error) {
      console.error(`[ScheduledMessages] Error sending ${scheduled.id}:`, error)

      // Mark as failed
      await db.scheduledMessage.update({
        where: { id: scheduled.id },
        data: { status: "FAILED" },
      })
    }
  }
}

// If running as standalone script
if (require.main === module) {
  processScheduledMessages()
    .then(() => {
      console.log("[ScheduledMessages] Complete")
      process.exit(0)
    })
    .catch((error) => {
      console.error("[ScheduledMessages] Fatal error:", error)
      process.exit(1)
    })
}
