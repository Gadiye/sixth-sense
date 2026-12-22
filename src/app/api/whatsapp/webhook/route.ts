import {
  appendWhatsAppMessage,
  getStoreSettings,
} from "@/app/lib/store"
import { verifyWhatsAppSignature } from "@/app/lib/whatsapp-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

interface WhatsAppMessagePayload {
  id?: string
  from?: string
  type?: string
  text?: { body?: string }
  button?: { text?: string; payload?: string }
  interactive?: {
    button_reply?: { title?: string }
    list_reply?: { title?: string }
  }
  image?: { caption?: string }
  video?: { caption?: string }
  document?: { filename?: string }
  location?: { name?: string; address?: string }
}

interface WhatsAppWebhookPayload {
  entry?: Array<{
    changes?: Array<{
      value?: {
        messages?: WhatsAppMessagePayload[]
        statuses?: Array<{
          id?: string
          status?: string
          recipient_id?: string
        }>
      }
    }>
  }>
}

function messageBody(message: WhatsAppMessagePayload) {
  return (
    message.text?.body ??
    message.button?.text ??
    message.interactive?.button_reply?.title ??
    message.interactive?.list_reply?.title ??
    message.image?.caption ??
    message.video?.caption ??
    message.document?.filename ??
    (message.location
      ? [message.location.name, message.location.address]
          .filter(Boolean)
          .join(", ")
      : "")
  )
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const mode = searchParams.get("hub.mode")
  const token = searchParams.get("hub.verify_token")
  const challenge = searchParams.get("hub.challenge")

  const { whatsapp } = await getStoreSettings()
  const expected = whatsapp.cloud.webhookVerifyToken

  if (!expected) {
    return new Response("WhatsApp webhook is not configured.", { status: 503 })
  }

  if (mode === "subscribe" && token === expected) {
    return new Response(challenge ?? "", {
      status: 200,
      headers: { "content-type": "text/plain; charset=utf-8" },
    })
  }

  return new Response("Forbidden", { status: 403 })
}

export async function POST(request: Request) {
  const { whatsapp } = await getStoreSettings()
  const signature = request.headers.get("x-hub-signature-256")
  const rawBody = await request.text()

  if (!whatsapp.cloud.webhookVerifyToken) {
    return new Response("WhatsApp webhook is not configured.", { status: 503 })
  }

  if (
    whatsapp.cloud.appSecret &&
    !verifyWhatsAppSignature(rawBody, signature, whatsapp.cloud.appSecret)
  ) {
    return new Response("Invalid signature", { status: 401 })
  }

  let payload: WhatsAppWebhookPayload
  try {
    payload = JSON.parse(rawBody) as WhatsAppWebhookPayload
  } catch {
    return new Response("Invalid payload", { status: 400 })
  }

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      for (const message of change.value?.messages ?? []) {
        if (!message.from) continue

        const body = messageBody(message)
        await appendWhatsAppMessage({
          direction: "in",
          phone: message.from,
          body:
            body ||
            `[${message.type ?? "message"} received — open WhatsApp to view]`,
          messageId: message.id,
          status: "received",
        })
      }
    }
  }

  return new Response("EVENT_RECEIVED", { status: 200 })
}
