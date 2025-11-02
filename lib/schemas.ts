import { z } from "zod"

// Message creation validation
export const CreateMessageSchema = z.object({
  threadId: z.string(),
  body: z.string().min(1).max(4000),
  channel: z.enum(["SMS", "WHATSAPP", "EMAIL", "TWITTER", "FACEBOOK"]),
  attachments: z
    .array(
      z.object({
        url: z.string().url(),
        type: z.enum(["image", "video", "document"]),
        fileName: z.string().optional(),
      }),
    )
    .optional(),
})

export type CreateMessageInput = z.infer<typeof CreateMessageSchema>

// Contact creation validation
export const CreateContactSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  twitterHandle: z.string().optional(),
  facebookId: z.string().optional(),
})

export type CreateContactInput = z.infer<typeof CreateContactSchema>

// Thread update validation
export const UpdateThreadSchema = z.object({
  status: z.enum(["OPEN", "CLOSED", "ARCHIVED"]).optional(),
  assignedTo: z.string().optional(),
})

export type UpdateThreadInput = z.infer<typeof UpdateThreadSchema>
