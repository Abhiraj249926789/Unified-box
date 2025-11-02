import { NextResponse } from "next/server"

export async function GET() {
  try {
    const integrations = [
      {
        id: "twilio",
        name: "Twilio",
        description: "SMS and WhatsApp messaging",
        configured: !!process.env.TWILIO_ACCOUNT_SID,
        envVars: ["TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_PHONE_NUMBER"],
      },
      {
        id: "resend",
        name: "Resend",
        description: "Email messaging",
        configured: !!process.env.RESEND_API_KEY,
        envVars: ["RESEND_API_KEY", "RESEND_FROM_EMAIL"],
      },
      {
        id: "facebook",
        name: "Facebook & Instagram",
        description: "Messenger and DM messaging",
        configured: !!process.env.FACEBOOK_PAGE_ACCESS_TOKEN,
        envVars: ["FACEBOOK_PAGE_ACCESS_TOKEN", "FACEBOOK_PAGE_ID", "INSTAGRAM_BUSINESS_ACCOUNT_ID"],
      },
      {
        id: "twitter",
        name: "Twitter/X",
        description: "Direct message support",
        configured: !!process.env.TWITTER_API_KEY,
        envVars: ["TWITTER_API_KEY", "TWITTER_API_SECRET", "TWITTER_ACCESS_TOKEN"],
      },
      {
        id: "hubspot",
        name: "HubSpot",
        description: "CRM integration and sync",
        configured: !!process.env.HUBSPOT_API_KEY,
        envVars: ["HUBSPOT_API_KEY"],
      },
    ]

    return NextResponse.json({
      success: true,
      integrations,
    })
  } catch (error) {
    console.error("Error fetching integration status:", error)
    return NextResponse.json({ error: "Failed to fetch integration status" }, { status: 500 })
  }
}
