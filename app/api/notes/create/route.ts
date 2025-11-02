import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

/**
 * Create a note on a thread or contact
 * POST /api/notes/create
 */
export async function POST(request: NextRequest) {
  try {
    const { threadId, contactId, content, isPrivate, userId, teamId } = await request.json()

    if (!content?.trim()) {
      return NextResponse.json({ error: "Note content cannot be empty" }, { status: 400 })
    }

    const note = await db.note.create({
      data: {
        threadId: threadId || null,
        contactId: contactId || null,
        content: content.trim(),
        isPrivate: !!isPrivate,
        createdById: userId,
        teamId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    return NextResponse.json(note)
  } catch (error) {
    console.error("Create note error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
