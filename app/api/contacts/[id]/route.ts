import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

/**
 * Get contact by ID with full history
 * GET /api/contacts/:id
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const contact = await db.contact.findUnique({
      where: { id: params.id },
      include: {
        threads: {
          include: {
            messages: {
              orderBy: { createdAt: "desc" },
              take: 50,
            },
          },
        },
        notes: {
          orderBy: { createdAt: "desc" },
        },
      },
    })

    if (!contact) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 })
    }

    return NextResponse.json(contact)
  } catch (error) {
    console.error("Get contact error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

/**
 * Update contact
 * PUT /api/contacts/:id
 */
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()

    const contact = await db.contact.update({
      where: { id: params.id },
      data: body,
    })

    return NextResponse.json(contact)
  } catch (error) {
    console.error("Update contact error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

/**
 * Delete contact
 * DELETE /api/contacts/:id
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await db.contact.update({
      where: { id: params.id },
      data: { status: "DELETED" },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete contact error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
