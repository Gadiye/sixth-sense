import "server-only"

export interface PickupMtaaniConfig {
  baseUrl: string
  apiKey: string
  businessId?: string
}

export interface PickupMtaaniLocation {
  id: number | string
  name: string
  [key: string]: unknown
}

export interface PickupMtaaniAgent {
  id: number | string
  name?: string
  business_name?: string
  location_name?: string
  area?: string
  fee?: number
  delivery_fee?: number
  [key: string]: unknown
}

export interface PickupMtaaniDoorstepDestination {
  id: number | string
  name: string
  fee?: number
  delivery_fee?: number
  [key: string]: unknown
}

export class PickupMtaaniError extends Error {
  status: number

  constructor(message: string, status = 500) {
    super(message)
    this.name = "PickupMtaaniError"
    this.status = status
  }
}

export function getPickupMtaaniConfig(): PickupMtaaniConfig | null {
  const baseUrl = process.env.PICKUP_MTAANI_API_URL?.trim().replace(/\/+$/, "")
  const apiKey = process.env.PICKUP_MTAANI_API_KEY?.trim()
  const businessId = process.env.PICKUP_MTAANI_BUSINESS_ID?.trim() || undefined

  if (!baseUrl || !apiKey) {
    return null
  }

  return { baseUrl, apiKey, businessId }
}

export function isPickupMtaaniConfigured(): boolean {
  return getPickupMtaaniConfig() !== null
}

async function pickupMtaaniFetch<T>(
  path: string,
  params?: Record<string, string | undefined>
): Promise<T> {
  const config = getPickupMtaaniConfig()
  if (!config) {
    throw new PickupMtaaniError(
      "Pickup Mtaani API is not configured on the server.",
      503
    )
  }

  const url = new URL(`${config.baseUrl}${path.startsWith("/") ? path : `/${path}`}`)
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, value)
      }
    }
  }

  const headers: Record<string, string> = {
    apiKey: config.apiKey,
    Accept: "application/json",
  }

  if (config.businessId) {
    headers["x-business-id"] = config.businessId
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    headers,
    cache: "no-store",
  })

  if (!response.ok) {
    const requestId = response.headers.get("x-request-id")
    const retryAfter = response.headers.get("retry-after")
    console.error("Pickup Mtaani API error", {
      path,
      status: response.status,
      requestId,
      retryAfter,
    })
    throw new PickupMtaaniError(
      `Pickup Mtaani request failed (${response.status}).`,
      response.status
    )
  }

  const json = (await response.json()) as { data?: T } | T
  if (json && typeof json === "object" && "data" in json && json.data !== undefined) {
    return json.data as T
  }
  return json as T
}

export async function listPickupMtaaniLocations(purpose?: "origin" | "destination") {
  return pickupMtaaniFetch<PickupMtaaniLocation[]>("/locations", {
    purpose,
  })
}

export async function listPickupMtaaniAgents(options?: {
  locationId?: string
  search?: string
}) {
  return pickupMtaaniFetch<PickupMtaaniAgent[]>("/agents", {
    locationId: options?.locationId,
    search: options?.search,
  })
}

export async function listDoorstepDestinations(options?: {
  search?: string
}) {
  return pickupMtaaniFetch<PickupMtaaniDoorstepDestination[]>(
    "/locations/doorstep-destinations",
    {
      search: options?.search,
    }
  )
}
