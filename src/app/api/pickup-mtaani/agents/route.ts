import { NextRequest, NextResponse } from "next/server"
import {
  isPickupMtaaniConfigured,
  listPickupMtaaniAgents,
  PickupMtaaniError,
} from "@/app/lib/pickup-mtaani"

export async function GET(request: NextRequest) {
  if (!isPickupMtaaniConfigured()) {
    return NextResponse.json({ configured: false, items: [] })
  }

  const locationId = request.nextUrl.searchParams.get("locationId") ?? undefined
  const search = request.nextUrl.searchParams.get("search") ?? undefined

  try {
    const items = await listPickupMtaaniAgents({ locationId, search })
    return NextResponse.json({
      configured: true,
      items: Array.isArray(items) ? items : [],
    })
  } catch (error) {
    if (error instanceof PickupMtaaniError) {
      return NextResponse.json(
        { configured: true, error: error.message, items: [] },
        { status: error.status }
      )
    }
    return NextResponse.json(
      { configured: true, error: "Failed to load Pickup Mtaani agents.", items: [] },
      { status: 500 }
    )
  }
}
