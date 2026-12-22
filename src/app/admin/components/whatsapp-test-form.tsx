"use client"

import { useActionState } from "react"
import { AlertTriangle, CheckCircle2, Send } from "lucide-react"
import { Button } from "@/app/components/ui/button"
import { Input } from "@/app/components/ui/input"
import { Label } from "@/app/components/ui/label"
import { Textarea } from "@/app/components/ui/textarea"
import { sendTestWhatsAppMessageAction } from "@/app/admin/actions"
import type { ActionState } from "@/app/lib/types"

export function WhatsAppTestForm({ cloudReady }: { cloudReady: boolean }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    sendTestWhatsAppMessageAction,
    {}
  )

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <div className="flex items-start gap-3 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{state.error}</p>
        </div>
      ) : null}

      {state.success ? (
        <div className="flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{state.success}</p>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="to">Recipient number</Label>
        <Input
          id="to"
          name="to"
          inputMode="tel"
          required
          placeholder="254712345678"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          name="message"
          rows={3}
          placeholder="Test message from Sixth Sense."
        />
      </div>

      <Button type="submit" variant="outline" disabled={pending || !cloudReady}>
        <Send className="h-4 w-4" />
        {pending ? "Sending..." : "Send test message"}
      </Button>

      {!cloudReady ? (
        <p className="text-xs text-amber-300">
          Save and enable the Cloud API before sending a test message.
        </p>
      ) : (
        <p className="text-xs text-zinc-500">
          Note: Meta only allows template-free messages within 24 hours of a
          customer&apos;s last message. Outside that window, use an approved
          template.
        </p>
      )}
    </form>
  )
}
