"use client"

import { updateOrderStatusAction } from "@/app/admin/actions"
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/app/lib/types"

export function OrderStatusForm({
  orderId,
  status,
}: {
  orderId: string
  status: OrderStatus
}) {
  return (
    <form action={updateOrderStatusAction}>
      <input type="hidden" name="id" value={orderId} />
      <select
        name="status"
        defaultValue={status}
        aria-label={`Update status for ${orderId}`}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="h-9 rounded-md border border-white/10 bg-zinc-900 px-2.5 text-xs text-zinc-200 outline-none transition-colors hover:border-white/20 focus:border-white/30 focus:ring-2 focus:ring-white/10"
      >
        {ORDER_STATUSES.map((value) => (
          <option key={value} value={value}>
            {ORDER_STATUS_LABELS[value]}
          </option>
        ))}
      </select>
    </form>
  )
}
