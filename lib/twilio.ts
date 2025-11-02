/**
 * Twilio integration for SMS and WhatsApp messaging
 * Handles sending/receiving messages and webhook processing
 */

import { Twilio } from "twilio"

const client = new Twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)

export interface TwilioMessage {
  to: string
  body: string
  mediaUrls?: string[]
  channel: "SMS" | "WHATSAPP"
}

export interface TwilioWebhookPayload {
  MessageSid: string
  From: string
  To: string
  Body: string
  NumMedia?: string
  Media?: Record<string, string>
  MessageStatus?: string
  ErrorCode?: string
}

/**
 * Send SMS or WhatsApp message via Twilio
 */
export async function sendTwilioMessage(message: TwilioMessage): Promise<string> {
  try {
    const messageResource = await client.messages.create({
      from:
        message.channel === "WHATSAPP"
          ? `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`
          : process.env.TWILIO_PHONE_NUMBER,
      to: message.channel === "WHATSAPP" ? `whatsapp:${message.to}` : message.to,
      body: message.body,
      mediaUrl: message.mediaUrls,
    })

    return messageResource.sid
  } catch (error) {
    console.error("Twilio send error:", error)
    throw new Error(`Failed to send ${message.channel} message`)
  }
}

/**
 * Validate Twilio webhook signature
 */
export function validateTwilioSignature(url: string, params: Record<string, string>, signature: string): boolean {
  const crypto = require("crypto")

  // Sort params alphabetically by key
  const sortedKeys = Object.keys(params).sort()
  let data = url

  for (const key of sortedKeys) {
    data += key + params[key]
  }

  const hash = crypto.createHmac("sha1", process.env.TWILIO_AUTH_TOKEN).update(data).digest("Base64")

  return hash === signature
}

/**
 * Parse Twilio webhook payload
 */
export function parseTwilioWebhook(payload: TwilioWebhookPayload) {
  return {
    externalId: payload.MessageSid,
    from: payload.From,
    to: payload.To,
    body: payload.Body,
    numMedia: Number.parseInt(payload.NumMedia || "0"),
    mediaUrls: extractMediaUrls(payload),
    status: payload.MessageStatus,
    errorCode: payload.ErrorCode,
  }
}

function extractMediaUrls(payload: TwilioWebhookPayload): string[] {
  const urls: string[] = []
  const numMedia = Number.parseInt(payload.NumMedia || "0")

  for (let i = 0; i < numMedia; i++) {
    const key = `MediaUrl${i}`
    if (payload[key as keyof TwilioWebhookPayload]) {
      urls.push(payload[key as keyof TwilioWebhookPayload] as string)
    }
  }

  return urls
}
