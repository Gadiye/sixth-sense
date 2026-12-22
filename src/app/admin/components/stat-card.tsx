import type { LucideIcon } from "lucide-react"
import { cn } from "@/app/lib/utils"

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string
  value: string | number
  hint?: string
  icon: LucideIcon
  tone?: "default" | "positive" | "warning"
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            {label}
          </p>
          <p className="text-2xl font-semibold tracking-tight text-white">{value}</p>
        </div>
        <span
          className={cn(
            "inline-flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-inset",
            tone === "positive" &&
              "bg-emerald-500/10 text-emerald-300 ring-emerald-500/25",
            tone === "warning" && "bg-amber-500/10 text-amber-300 ring-amber-500/25",
            tone === "default" && "bg-white/5 text-zinc-300 ring-white/10"
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      {hint ? <p className="mt-4 text-xs text-zinc-500">{hint}</p> : null}
    </div>
  )
}
