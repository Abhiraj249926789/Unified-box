import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { action, data } = await request.json()

    if (!process.env.HUBSPOT_API_KEY) {
      return NextResponse.json({ error: "HubSpot API key not configured" }, { status: 400 })
    }

    const hubspotApiKey = process.env.HUBSPOT_API_KEY

    if (action === "sync-contact") {
      // Sync contact to HubSpot
      const response = await fetch("https://api.hubapi.com/crm/v3/objects/contacts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${hubspotApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          properties: {
            firstname: data.firstName,
            lastname: data.lastName,
            email: data.email,
            phone: data.phone,
          },
        }),
      })

      if (!response.ok) {
        return NextResponse.json({ error: "Failed to sync contact to HubSpot" }, { status: response.status })
      }

      const hubspotContact = await response.json()
      return NextResponse.json({
        success: true,
        hubspotId: hubspotContact.id,
      })
    }

    if (action === "create-deal") {
      // Create deal in HubSpot
      const response = await fetch("https://api.hubapi.com/crm/v3/objects/deals", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${hubspotApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          properties: {
            dealname: data.dealName,
            dealstage: data.stage || "negotiation",
            amount: data.amount,
          },
          associations: [
            {
              types: [{ associationCategory: "HUBSPOT_DEFINED", associationType: "contact_to_deal" }],
              id: data.contactId,
            },
          ],
        }),
      })

      if (!response.ok) {
        return NextResponse.json({ error: "Failed to create deal in HubSpot" }, { status: response.status })
      }

      const deal = await response.json()
      return NextResponse.json({
        success: true,
        dealId: deal.id,
      })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("HubSpot sync error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    )
  }
}
