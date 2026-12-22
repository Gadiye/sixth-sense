"use client"

import { useActionState } from "react"
import { ShieldCheck } from "lucide-react"
import { loginAction } from "@/app/admin/actions"
import { Button } from "@/app/components/ui/button"
import { Input } from "@/app/components/ui/input"
import { Label } from "@/app/components/ui/label"

export function LoginForm({
  demoEmail,
  demoPassword,
}: {
  demoEmail?: string
  demoPassword?: string
}) {
  const [state, formAction, pending] = useActionState(loginAction, {})

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? (
        <div className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{state.error}</p>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="admin@sixthsense.com"
          defaultValue={demoEmail}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Enter your password"
          defaultValue={demoPassword}
        />
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Signing in..." : "Sign in to admin"}
      </Button>

      {demoEmail && demoPassword ? (
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3 text-xs text-zinc-400">
          <p className="font-medium text-zinc-300">Development login</p>
          <p className="mt-1">
            Email: <span className="text-zinc-200">{demoEmail}</span>
          </p>
          <p>
            Password: <span className="text-zinc-200">{demoPassword}</span>
          </p>
          <p className="mt-2 text-zinc-500">
            Set ADMIN_EMAIL and ADMIN_PASSWORD to replace these credentials.
          </p>
        </div>
      ) : null}
    </form>
  )
}
