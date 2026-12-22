import Link from "next/link"
import {
  CircleDollarSign,
  Clock,
  Search,
  ShoppingBag,
  TrendingUp,
} from "lucide-react"
import { Button } from "@/app/components/ui/button"
import { Input } from "@/app/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table"
import { PageHeader } from "@/app/admin/components/page-header"
import { OrderStatusForm } from "@/app/admin/components/order-status-form"
import { OrderSourceBadge } from "@/app/admin/components/status-badge"
import { StatCard } from "@/app/admin/components/stat-card"
import { getOrders } from "@/app/lib/store"
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/app/lib/types"
import { formatDate, formatPrice } from "@/app/lib/utils"

const statusFilters = [
  { value: "all", label: "All" },
  ...ORDER_STATUSES.map((status) => ({
    value: status,
    label: ORDER_STATUS_LABELS[status],
  })),
]

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>
}) {
  const params = await searchParams
  const q = (params.q ?? "").trim()
  const rawStatus = params.status ?? "all"
  const status: "all" | OrderStatus = ORDER_STATUSES.includes(
    rawStatus as OrderStatus
  )
    ? (rawStatus as OrderStatus)
    : "all"

  const orders = await getOrders()
  let filtered = orders

  if (status !== "all") {
    filtered = filtered.filter((order) => order.status === status)
  }

  if (q) {
    const needle = q.toLowerCase()
    filtered = filtered.filter(
      (order) =>
        order.id.toLowerCase().includes(needle) ||
        order.customerName.toLowerCase().includes(needle) ||
        order.customerEmail.toLowerCase().includes(needle)
    )
  }

  const paidOrders = orders.filter((order) => order.status !== "cancelled")
  const revenue = paidOrders.reduce((total, order) => total + order.total, 0)
  const pendingCount = orders.filter((order) => order.status === "pending").length
  const averageOrder = paidOrders.length ? revenue / paidOrders.length : 0

  return (
    <>
      <PageHeader
        title="Orders"
        description="Follow every order from payment through delivery, and update its status as it moves."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Orders" value={orders.length} icon={ShoppingBag} />
        <StatCard
          label="Revenue"
          value={formatPrice(revenue)}
          hint={`${paidOrders.length} non-cancelled orders`}
          icon={CircleDollarSign}
          tone="positive"
        />
        <StatCard
          label="Pending"
          value={pendingCount}
          hint="Waiting to be processed"
          icon={Clock}
          tone={pendingCount > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Average order"
          value={formatPrice(averageOrder)}
          hint="Across non-cancelled orders"
          icon={TrendingUp}
        />
      </div>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form action="/admin/orders" className="flex w-full max-w-md gap-2">
          {status !== "all" ? (
            <input type="hidden" name="status" value={status} />
          ) : null}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Search order, customer, or email"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap gap-2">
          {statusFilters.map((option) => {
            const href =
              option.value === "all"
                ? `/admin/orders${q ? `?q=${encodeURIComponent(q)}` : ""}`
                : `/admin/orders?status=${option.value}${
                    q ? `&q=${encodeURIComponent(q)}` : ""
                  }`
            return (
              <Link
                key={option.value}
                href={href}
                className={
                  status === option.value
                    ? "rounded-full bg-white px-3 py-1.5 text-xs font-medium text-black"
                    : "rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
                }
              >
                {option.label}
              </Link>
            )
          })}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900/60">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Items</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((order) => {
              const units = order.items.reduce(
                (total, item) => total + item.quantity,
                0
              )
              return (
                <TableRow key={order.id} className="border-white/10">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-medium text-white hover:underline"
                      >
                        {order.id.replace("ord_", "#")}
                      </Link>
                      <OrderSourceBadge source={order.source} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-zinc-200">{order.customerName}</p>
                    <p className="text-xs text-zinc-500">
                      {order.customerEmail || order.customerPhone || "—"}
                    </p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-zinc-400">
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell>
                    <p className="text-zinc-300">
                      {units} {units === 1 ? "item" : "items"}
                    </p>
                    <p className="max-w-[220px] truncate text-xs text-zinc-500">
                      {order.items.map((item) => item.name).join(", ")}
                    </p>
                  </TableCell>
                  <TableCell className="text-right text-zinc-200">
                    {formatPrice(order.total)}
                  </TableCell>
                  <TableCell>
                    <OrderStatusForm orderId={order.id} status={order.status} />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>

        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-zinc-400">No orders match this view.</p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/admin/orders">Clear filters</Link>
            </Button>
          </div>
        ) : null}
      </div>

      <p className="mt-4 text-xs text-zinc-600">
        Showing {filtered.length} of {orders.length} orders.
      </p>
    </>
  )
}
