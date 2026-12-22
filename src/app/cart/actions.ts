"use server"

import { revalidatePath } from "next/cache"
import {
  appendWhatsAppMessage,
  createWhatsAppOrder,
  getStoreSettings,
} from "@/app/lib/store"
import { formatPrice } from "@/app/lib/utils"
import { buildWhatsAppUrl, normalizeWhatsAppNumber } from "@/app/lib/whatsapp"
import { sendWhatsAppText } from "@/app/lib/whatsapp-server"
import type { CheckoutState } from "@/app/lib/types"

interface CartLineInput {
  productId: string
  quantity: number
}

function parseLines(value: FormDataEntryValue | null): CartLineInput[] | null {
  if (typeof value !== "string") return null

  try {
    const parsed = JSON.parse(value) as unknown
    if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 50) {
      return null
    }

    const lines: CartLineInput[] = []
    for (const entry of parsed) {
      if (!entry || typeof entry !== "object") return null
      const line = entry as { productId?: unknown; quantity?: unknown }
      if (
        typeof line.productId !== "string" ||
        !line.productId ||
        typeof line.quantity !== "number" ||
        !Number.isInteger(line.quantity) ||
        line.quantity < 1 ||
        line.quantity > 99
      ) {
        return null
      }
      lines.push({ productId: line.productId, quantity: line.quantity })
    }
    return lines
  } catch {
    return null
  }
}

export async function startWhatsAppOrderAction(
  _previousState: CheckoutState,
  formData: FormData
): Promise<CheckoutState> {
  const settings = await getStoreSettings()
  const whatsapp = settings.whatsapp

  if (!whatsapp.enabled || !whatsapp.number) {
    return {
      error:
        "WhatsApp ordering is not available yet. Please try again later or use the contact page.",
    }
  }

  const name = String(formData.get("name") ?? "").trim()
  const phone = normalizeWhatsAppNumber(String(formData.get("phone") ?? ""))
  const email = String(formData.get("email") ?? "").trim().toLowerCase()
  const address = String(formData.get("address") ?? "").trim()
  const city = String(formData.get("city") ?? "").trim()
  const note = String(formData.get("note") ?? "").trim()
  const deliveryMethod = String(formData.get("deliveryMethod") ?? "standard").trim()
  const pickupMtaaniId = String(formData.get("pickupMtaaniId") ?? "").trim()
  const pickupMtaaniLabel = String(formData.get("pickupMtaaniLabel") ?? "").trim()
  const pickupMtaaniFeeRaw = String(formData.get("pickupMtaaniFee") ?? "").trim()
  const pickupMtaaniFee =
    pickupMtaaniFeeRaw && Number.isFinite(Number(pickupMtaaniFeeRaw))
      ? Number(pickupMtaaniFeeRaw)
      : undefined
  const items = parseLines(formData.get("items"))

  if (name.length < 2) {
    return { error: "Enter your full name." }
  }
  if (phone.length < 8 || phone.length > 15) {
    return {
      error:
        "Enter a valid WhatsApp number with the country code, for example 254712345678.",
    }
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address or leave it blank." }
  }
  if (address.length < 5) {
    return { error: "Enter your delivery address." }
  }
  if (city.length < 2) {
    return { error: "Enter your town or city." }
  }
  if (note.length > 500) {
    return { error: "Order notes must be 500 characters or fewer." }
  }
  if (!items) {
    return { error: "Your cart is empty or contains invalid items." }
  }

  const result = await createWhatsAppOrder({
    name,
    phone,
    email,
    address,
    city,
    note,
    items,
  })

  if (result.error || !result.order) {
    return {
      error: result.error ?? "Unable to create your order. Please try again.",
    }
  }

  const order = result.order
  const lines = [
    `Hi ${whatsapp.displayName || "Sixth Sense"}, I'd like to place an order:`,
    "",
    ...order.items.map(
      (item) =>
        `• ${item.quantity}x ${item.name} — ${formatPrice(
          item.price * item.quantity
        )}`
    ),
    "",
    `Total: ${formatPrice(order.total)}`,
    `Order ref: ${order.id.replace("ord_", "#")}`,
    `Name: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    order.customerEmail ? `Email: ${order.customerEmail}` : null,
    `Delivery: ${address}, ${city}`,
    deliveryMethod === "agent" && pickupMtaaniLabel
      ? `Pickup Mtaani Agent: ${pickupMtaaniLabel} (ID: ${pickupMtaaniId})${
          pickupMtaaniFee !== undefined ? ` — Fee: ${formatPrice(pickupMtaaniFee)}` : ""
        }`
      : null,
    deliveryMethod === "doorstep" && pickupMtaaniLabel
      ? `Pickup Mtaani Doorstep: ${pickupMtaaniLabel} (ID: ${pickupMtaaniId})${
          pickupMtaaniFee !== undefined ? ` — Fee: ${formatPrice(pickupMtaaniFee)}` : ""
        }`
      : null,
    order.note ? `Note: ${order.note}` : null,
  ].filter((line): line is string => line !== null)

  const whatsappUrl = buildWhatsAppUrl(whatsapp.number, lines.join("\n"))
  if (!whatsappUrl) {
    return { error: "The store WhatsApp number is invalid." }
  }

  if (
    whatsapp.cloud.enabled &&
    whatsapp.cloud.notifyOnOrderCreated &&
    order.customerPhone
  ) {
    const body = `Hi ${order.customerName}, thanks for your Sixth Sense order ${order.id.replace(
      "ord_",
      "#"
    )}. We have received it and will confirm it on WhatsApp shortly. Total: ${formatPrice(
      order.total
    )}.`

    const sent = await sendWhatsAppText(
      whatsapp.cloud,
      order.customerPhone,
      body
    )

    if (sent.ok) {
      await appendWhatsAppMessage({
        direction: "out",
        phone: order.customerPhone,
        body,
        messageId: sent.messageId,
        status: "sent",
      })
    } else {
      console.error("WhatsApp order confirmation failed:", sent.error)
    }
  }

  revalidatePath("/products")
  revalidatePath("/admin")
  revalidatePath("/admin/orders")
  revalidatePath("/admin/products")

  return { orderId: order.id, whatsappUrl }
}
