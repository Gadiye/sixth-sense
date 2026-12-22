import { cn } from "@/app/lib/utils"
import {
  ORDER_STATUS_LABELS,
  type OrderSource,
  type OrderStatus,
} from "@/app/lib/types"

const orderStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
  processing: "bg-sky-500/10 text-sky-300 ring-sky-500/30",
  shipped: "bg-violet-500/10 text-violet-300 ring-violet-500/30",
  delivered: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
  cancelled: "bg-rose-500/10 text-rose-300 ring-rose-500/30",
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        orderStyles[status]
      )}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  )
}

export function OrderSourceBadge({ source }: { source?: OrderSource }) {
  if (source !== "whatsapp") return null

  return (
    <span className="inline-flex items-center rounded-full bg-[#25D366]/10 px-2 py-0.5 text-[10px] font-medium text-[#25D366] ring-1 ring-inset ring-[#25D366]/30">
      WhatsApp
    </span>
  )
}

export function ProductStatusBadge({ active }: { active: boolean }) {  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        active
          ? "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30"
          : "bg-zinc-500/10 text-zinc-400 ring-zinc-500/30"
      )}
    >
      {active ? "Active" : "Draft"}
    </span>
  )
}

export function UserStatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        active
          ? "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30"
          : "bg-rose-500/10 text-rose-300 ring-rose-500/30"
      )}
    >
      {active ? "Active" : "Blocked"}
    </span>
  )
}

export function StockBadge({ stock }: { stock: number }) {
  const tone =
    stock === 0
      ? "bg-rose-500/10 text-rose-300 ring-rose-500/30"
      : stock <= 5
        ? "bg-amber-500/10 text-amber-300 ring-amber-500/30"
        : "bg-zinc-500/10 text-zinc-300 ring-zinc-500/30"

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        tone
      )}
    >
      {stock === 0 ? "Out of stock" : `${stock} in stock`}
    </span>
  )
}
