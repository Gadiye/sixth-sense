import { NextRequest, NextResponse } from "next/server"
import {
  isPickupMtaaniConfigured,
  listPickupMtaaniLocations,
  PickupMtaaniError,
} from "@/app/lib/pickup-mtaani"

export async function GET(request: NextRequest) {
  if (!isPickupMtaaniConfigured()) {
    return NextResponse.json({ configured: false, items: [] })
  }

  const purposeParam = request.nextUrl.searchParams.get("purpose")
  const purpose =
    purposeParam === "origin" || purposeParam === "destination"
      ? purposeParam
      : undefined

  try {
    const items = await listPickupMtaaniLocations(purpose)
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
      { configured: true, error: "Failed to load Pickup Mtaani locations.", items: [] },
      { status: 500 }
    )
  }
}
