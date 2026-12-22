import { headers } from "next/headers"
import { ArrowDownLeft, ArrowUpRight, MessageSquare } from "lucide-react"
import { PageHeader } from "@/app/admin/components/page-header"
import {
  WhatsAppSettingsForm,
  type MaskedWhatsAppSettings,
} from "@/app/admin/components/whatsapp-settings-form"
import { WhatsAppTestForm } from "@/app/admin/components/whatsapp-test-form"
import { getStoreSettings, getWhatsAppMessages } from "@/app/lib/store"
import { formatDateTime } from "@/app/lib/utils"

export const dynamic = "force-dynamic"

function maskSettings(
  settings: Awaited<ReturnType<typeof getStoreSettings>>
): MaskedWhatsAppSettings {
  return {
    enabled: settings.whatsapp.enabled,
    number: settings.whatsapp.number,
    displayName: settings.whatsapp.displayName,
    defaultMessage: settings.whatsapp.defaultMessage,
    cloud: {
      enabled: settings.whatsapp.cloud.enabled,
      phoneNumberId: settings.whatsapp.cloud.phoneNumberId,
      apiVersion: settings.whatsapp.cloud.apiVersion,
      notifyOnOrderCreated: settings.whatsapp.cloud.notifyOnOrderCreated,
      notifyOnStatusChange: settings.whatsapp.cloud.notifyOnStatusChange,
      hasAccessToken: Boolean(settings.whatsapp.cloud.accessToken),
      hasAppSecret: Boolean(settings.whatsapp.cloud.appSecret),
      hasWebhookVerifyToken: Boolean(
        settings.whatsapp.cloud.webhookVerifyToken
      ),
    },
  }
}

export default async function AdminSettingsPage() {
  const [settings, messages, headerStore] = await Promise.all([
    getStoreSettings(),
    getWhatsAppMessages(15),
    headers(),
  ])

  const host = headerStore.get("host") ?? "localhost:3000"
  const protocol =
    headerStore.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")
  const webhookUrl = `${protocol}://${host}/api/whatsapp/webhook`

  const cloud = settings.whatsapp.cloud
  const cloudReady = Boolean(
    cloud.enabled && cloud.accessToken && cloud.phoneNumberId
  )

  return (
    <>
      <PageHeader
        title="Settings"
        description="Control WhatsApp ordering and connect the optional Cloud API for automated messages."
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px] xl:items-start">
        <WhatsAppSettingsForm
          settings={maskSettings(settings)}
          webhookUrl={webhookUrl}
        />

        <div className="space-y-6">
          <section className="rounded-xl border border-white/10 bg-zinc-900/60 p-5">
            <h2 className="text-sm font-semibold text-white">Send a test</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Confirm the Cloud API credentials send through Meta.
            </p>
            <div className="mt-4">
              <WhatsAppTestForm cloudReady={cloudReady} />
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-zinc-900/60">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Recent messages
                </h2>
                <p className="text-xs text-zinc-500">
                  Latest inbound and outbound WhatsApp activity.
                </p>
              </div>
              <MessageSquare className="h-4 w-4 text-zinc-500" />
            </div>

            {messages.length === 0 ? (
              <p className="p-5 text-sm text-zinc-500">
                No WhatsApp messages yet. Inbound messages appear here once the
                webhook is connected.
              </p>
            ) : (
              <ul className="max-h-[520px] divide-y divide-white/10 overflow-y-auto">
                {messages.map((message) => {
                  const inbound = message.direction === "in"
                  return (
                    <li key={message.id} className="space-y-1.5 px-5 py-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={
                            inbound
                              ? "inline-flex items-center gap-1.5 text-xs text-emerald-300"
                              : "inline-flex items-center gap-1.5 text-xs text-sky-300"
                          }
                        >
                          {inbound ? (
                            <ArrowDownLeft className="h-3.5 w-3.5" />
                          ) : (
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          )}
                          {inbound ? "Inbound" : "Outbound"}
                        </span>
                        <span className="text-[11px] text-zinc-600">
                          {formatDateTime(message.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500">{message.phone}</p>
                      <p className="text-sm text-zinc-300">{message.body}</p>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  )
}
