import { createHmac, timingSafeEqual } from "node:crypto"
import type { WhatsAppCloudSettings } from "@/app/lib/types"
import { normalizeWhatsAppNumber } from "@/app/lib/whatsapp"

export type WhatsAppSendResult =
  | { ok: true; messageId?: string }
  | { ok: false; error: string }

export async function sendWhatsAppText(
  cloud: WhatsAppCloudSettings,
  to: string,
  body: string
): Promise<WhatsAppSendResult> {
  if (!cloud.enabled) {
    return { ok: false, error: "WhatsApp Cloud API is disabled." }
  }
  if (!cloud.accessToken || !cloud.phoneNumberId) {
    return { ok: false, error: "WhatsApp Cloud API credentials are missing." }
  }

  const recipient = normalizeWhatsAppNumber(to)
  if (!recipient) {
    return { ok: false, error: "No valid WhatsApp phone number was provided." }
  }

  const version = cloud.apiVersion || "v23.0"

  try {
    const response = await fetch(
      `https://graph.facebook.com/${version}/${cloud.phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cloud.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: recipient,
          type: "text",
          text: { body: body.slice(0, 4096) },
        }),
      }
    )

    const data = (await response.json().catch(() => null)) as
      | {
          messages?: Array<{ id?: string }>
          error?: { message?: string }
        }
      | null

    if (!response.ok) {
      return {
        ok: false,
        error:
          data?.error?.message ??
          `WhatsApp API returned ${response.status} ${response.statusText}.`,
      }
    }

    return { ok: true, messageId: data?.messages?.[0]?.id }
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to reach the WhatsApp API.",
    }
  }
}

export function verifyWhatsAppSignature(
  rawBody: string,
  signatureHeader: string | null,
  appSecret: string
) {
  if (!appSecret) return true
  if (!signatureHeader?.startsWith("sha256=")) return false

  const provided = signatureHeader.slice("sha256=".length)
  const expected = createHmac("sha256", appSecret).update(rawBody).digest("hex")

  const first = Buffer.from(provided, "utf8")
  const second = Buffer.from(expected, "utf8")
  if (first.length !== second.length) return false
  return timingSafeEqual(first, second)
}
