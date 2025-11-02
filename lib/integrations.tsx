/**
 * Channel integration factory for sending/receiving messages across platforms
 */

export interface ChannelSender {
  send(payload: SendPayload): Promise<SendResult>
}

export interface SendPayload {
  to: string
  body: string
  attachments?: Attachment[]
  metadata?: Record<string, any>
}

export interface SendResult {
  externalId: string
  status: "pending" | "sent" | "failed"
  error?: string
}

export interface Attachment {
  url: string
  type: "image" | "video" | "document"
  fileName?: string
}

/**
 * Create a channel sender based on channel type
 */
export function createChannelSender(channel: string): ChannelSender {
  switch (channel.toLowerCase()) {
    case "sms":
    case "whatsapp":
      return new TwilioSender(channel)
    case "email":
      return new EmailSender()
    case "twitter":
      return new TwitterSender()
    case "facebook":
      return new FacebookSender()
    case "instagram":
      return new InstagramSender()
    default:
      throw new Error(`Unsupported channel: ${channel}`)
  }
}

class TwilioSender implements ChannelSender {
  private channel: string

  constructor(channel: string) {
    this.channel = channel
  }

  async send(payload: SendPayload): Promise<SendResult> {
    // TODO: Implement Twilio API calls
    return {
      externalId: "mock-id",
      status: "pending",
    }
  }
}

import { sendEmail } from "./email-sender"
import { sendTwitterDM, sendFacebookMessage, sendInstagramDM } from "./social-media-sender"

class EmailSender implements ChannelSender {
  async send(payload: SendPayload): Promise<SendResult> {
    const result = await sendEmail({
      to: payload.to,
      subject: "New Message",
      body: payload.body,
      html: `<p>${payload.body.replace(/\n/g, "<br>")}</p>`,
    })

    return {
      externalId: result.externalId,
      status: result.status as "pending" | "sent" | "failed",
      error: result.error,
    }
  }
}

class TwitterSender implements ChannelSender {
  async send(payload: SendPayload): Promise<SendResult> {
    const result = await sendTwitterDM({
      to: payload.to,
      body: payload.body,
      attachments: payload.attachments,
    })

    return {
      externalId: result.externalId,
      status: result.status,
      error: result.error,
    }
  }
}

class FacebookSender implements ChannelSender {
  async send(payload: SendPayload): Promise<SendResult> {
    const result = await sendFacebookMessage({
      to: payload.to,
      body: payload.body,
      attachments: payload.attachments,
    })

    return {
      externalId: result.externalId,
      status: result.status,
      error: result.error,
    }
  }
}

class InstagramSender implements ChannelSender {
  async send(payload: SendPayload): Promise<SendResult> {
    const result = await sendInstagramDM({
      to: payload.to,
      body: payload.body,
      attachments: payload.attachments,
    })

    return {
      externalId: result.externalId,
      status: result.status,
      error: result.error,
    }
  }
}
