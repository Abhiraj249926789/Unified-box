import { Resend } from "resend"

export interface EmailSendPayload {
  to: string
  subject: string
  body: string
  html?: string
  attachments?: Array<{
    filename: string
    content: Buffer | string
  }>
}

export interface EmailSendResult {
  externalId: string
  status: "pending" | "sent" | "failed"
  error?: string
}

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendEmail(payload: EmailSendPayload): Promise<EmailSendResult> {
  try {
    if (!process.env.RESEND_API_KEY) {
      return {
        externalId: "demo-email-" + Date.now(),
        status: "sent",
      }
    }

    const result = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "noreply@inbox.app",
      to: payload.to,
      subject: payload.subject,
      html: payload.html || `<p>${payload.body}</p>`,
    })

    if (result.error) {
      return {
        externalId: "",
        status: "failed",
        error: result.error.message,
      }
    }

    return {
      externalId: result.data?.id || "email-" + Date.now(),
      status: "sent",
    }
  } catch (error) {
    return {
      externalId: "",
      status: "failed",
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}
