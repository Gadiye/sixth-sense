"use client"

import { useActionState } from "react"
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  MessageCircle,
  ShieldCheck,
} from "lucide-react"
import { Button } from "@/app/components/ui/button"
import { Input } from "@/app/components/ui/input"
import { Label } from "@/app/components/ui/label"
import { Textarea } from "@/app/components/ui/textarea"
import { saveWhatsAppSettingsAction } from "@/app/admin/actions"
import type { ActionState } from "@/app/lib/types"

export interface MaskedWhatsAppSettings {
  enabled: boolean
  number: string
  displayName: string
  defaultMessage: string
  cloud: {
    enabled: boolean
    phoneNumberId: string
    apiVersion: string
    notifyOnOrderCreated: boolean
    notifyOnStatusChange: boolean
    hasAccessToken: boolean
    hasAppSecret: boolean
    hasWebhookVerifyToken: boolean
  }
}

function Toggle({
  name,
  label,
  description,
  defaultChecked,
}: {
  name: string
  label: string
  description: string
  defaultChecked: boolean
}) {
  return (
    <label className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-0.5 h-4 w-4 rounded border-white/20 bg-black accent-white"
      />
      <span>
        <span className="block text-sm font-medium text-white">{label}</span>
        <span className="block text-xs text-zinc-500">{description}</span>
      </span>
    </label>
  )
}

export function WhatsAppSettingsForm({
  settings,
  webhookUrl,
}: {
  settings: MaskedWhatsAppSettings
  webhookUrl: string
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    saveWhatsAppSettingsAction,
    {}
  )

  return (
    <form action={formAction} className="space-y-6">
      {state.error ? (
        <div className="flex items-start gap-3 rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{state.error}</p>
        </div>
      ) : null}

      {state.success ? (
        <div className="flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{state.success}</p>
        </div>
      ) : null}

      <section className="rounded-xl border border-white/10 bg-zinc-900/60 p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-[#25D366]" />
          <h2 className="text-sm font-semibold text-white">Click-to-chat</h2>
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Customers can send a prefilled order straight to this number from the
          storefront and cart.
        </p>

        <div className="mt-5 space-y-5">
          <Toggle
            name="enabled"
            label="Enable WhatsApp ordering"
            description="Shows WhatsApp buttons on product cards, the cart, and a floating chat button."
            defaultChecked={settings.enabled}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="number">WhatsApp number</Label>
              <Input
                id="number"
                name="number"
                inputMode="tel"
                defaultValue={settings.number}
                placeholder="254712345678"
              />
              <p className="text-xs text-zinc-500">
                Digits only, including the country code.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="displayName">Chat display name</Label>
              <Input
                id="displayName"
                name="displayName"
                defaultValue={settings.displayName}
                placeholder="Sixth Sense"
              />
              <p className="text-xs text-zinc-500">
                Used to greet customers in the prefilled message.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="defaultMessage">Floating chat message</Label>
            <Textarea
              id="defaultMessage"
              name="defaultMessage"
              rows={3}
              maxLength={500}
              defaultValue={settings.defaultMessage}
              placeholder="Hi Sixth Sense, I'd like to ask about your products."
            />
            <p className="text-xs text-zinc-500">
              The message that opens when someone taps the WhatsApp button.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-zinc-900/60 p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Cloud className="h-4 w-4 text-sky-300" />
          <h2 className="text-sm font-semibold text-white">
            WhatsApp Cloud API
          </h2>
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Optional automation through Meta. Leave this off until you have a
          WhatsApp Business account, phone number ID, and access token.
        </p>

        <div className="mt-5 space-y-5">
          <Toggle
            name="cloudEnabled"
            label="Enable Cloud API"
            description="Activates automated confirmations, status updates, and the inbound webhook."
            defaultChecked={settings.cloud.enabled}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phoneNumberId">Phone number ID</Label>
              <Input
                id="phoneNumberId"
                name="phoneNumberId"
                defaultValue={settings.cloud.phoneNumberId}
                placeholder="123456789012345"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="apiVersion">API version</Label>
              <Input
                id="apiVersion"
                name="apiVersion"
                defaultValue={settings.cloud.apiVersion}
                placeholder="v23.0"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="accessToken">Access token</Label>
            <Input
              id="accessToken"
              name="accessToken"
              type="password"
              autoComplete="off"
              placeholder={
                settings.cloud.hasAccessToken
                  ? "Saved — leave blank to keep"
                  : "Meta permanent access token"
              }
            />
            <p className="text-xs text-zinc-500">
              Stored on the server only and never sent to the storefront.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="appSecret">App secret</Label>
              <Input
                id="appSecret"
                name="appSecret"
                type="password"
                autoComplete="off"
                placeholder={
                  settings.cloud.hasAppSecret
                    ? "Saved — leave blank to keep"
                    : "Used to verify webhook signatures"
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="webhookVerifyToken">Webhook verify token</Label>
              <Input
                id="webhookVerifyToken"
                name="webhookVerifyToken"
                type="password"
                autoComplete="off"
                placeholder={
                  settings.cloud.hasWebhookVerifyToken
                    ? "Saved — leave blank to keep"
                    : "Create a random token"
                }
              />
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-white/10 bg-white/[0.03] p-4">
            <p className="flex items-center gap-2 text-xs font-medium text-zinc-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Webhook callback URL
            </p>
            <code className="mt-2 block break-all rounded-md bg-black/40 px-3 py-2 text-xs text-zinc-400">
              {webhookUrl}
            </code>
            <p className="mt-2 text-xs text-zinc-500">
              Paste this into Meta · WhatsApp · Configuration. Use the same
              verify token above when subscribing to messages.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Toggle
              name="notifyOnOrderCreated"
              label="Notify on new order"
              description="Send the customer a WhatsApp confirmation when a cart order is placed."
              defaultChecked={settings.cloud.notifyOnOrderCreated}
            />
            <Toggle
              name="notifyOnStatusChange"
              label="Notify on status change"
              description="Message the customer when an admin updates their order status."
              defaultChecked={settings.cloud.notifyOnStatusChange}
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save WhatsApp settings"}
        </Button>
      </div>
    </form>
  )
}
