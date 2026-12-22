import { NextRequest, NextResponse } from "next/server"
import {
  isPickupMtaaniConfigured,
  listDoorstepDestinations,
  PickupMtaaniError,
} from "@/app/lib/pickup-mtaani"

export async function GET(request: NextRequest) {
  if (!isPickupMtaaniConfigured()) {
    return NextResponse.json({ configured: false, items: [] })
  }

  const search = request.nextUrl.searchParams.get("search") ?? undefined

  try {
    const items = await listDoorstepDestinations({ search })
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
      {
        configured: true,
        error: "Failed to load Pickup Mtaani doorstep destinations.",
        items: [],
      },
      { status: 500 }
    )
  }
}
