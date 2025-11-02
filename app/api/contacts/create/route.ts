import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { CreateContactSchema } from "@/lib/schemas"

/**
 * Create a new contact
 * POST /api/contacts/create
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input
    const validation = CreateContactSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.flatten() }, { status: 400 })
    }

    const { firstName, lastName, email, phone, twitterHandle, facebookId } = validation.data

    // TODO: Get team from session
    const teamId = process.env.DEFAULT_TEAM_ID || "default-team"

    // Check for duplicate
    if (email) {
      const existing = await db.contact.findFirst({
        where: { email, teamId },
      })
      if (existing) {
        return NextResponse.json({ error: "Contact with this email already exists" }, { status: 409 })
      }
    }

    // Create contact
    const contact = await db.contact.create({
      data: {
        firstName: firstName || null,
        lastName: lastName || null,
        email: email || null,
        phone: phone || null,
        twitterHandle: twitterHandle || null,
        facebookId: facebookId || null,
        teamId,
      },
    })

    return NextResponse.json(contact)
  } catch (error) {
    console.error("Create contact error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
