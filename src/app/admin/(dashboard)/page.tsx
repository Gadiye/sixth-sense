import Link from "next/link"
import {
  AlertTriangle,
  ChevronRight,
  CircleDollarSign,
  Package,
  Plus,
  ShoppingBag,
  Users,
} from "lucide-react"
import { Button } from "@/app/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table"
import { getStoreData } from "@/app/lib/store"
import { formatDate, formatPrice } from "@/app/lib/utils"
import { PageHeader } from "@/app/admin/components/page-header"
import { StatCard } from "@/app/admin/components/stat-card"
import { OrderStatusBadge } from "@/app/admin/components/status-badge"

export default async function AdminOverviewPage() {
  const { products, orders, users } = await getStoreData()

  const paidOrders = orders.filter((order) => order.status !== "cancelled")
  const revenue = paidOrders.reduce((total, order) => total + order.total, 0)
  const activeProducts = products.filter((product) => product.active).length
  const pendingOrders = orders.filter((order) => order.status === "pending").length
  const activeCustomers = users.filter((user) => user.active).length

  const recentOrders = orders
    .slice()
    .sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5)

  const lowStock = products
    .filter((product) => product.active && product.stock <= 5)
    .sort((a, b) => a.stock - b.stock)

  const unitsByProduct = new Map<string, { name: string; units: number }>()
  for (const order of paidOrders) {
    for (const item of order.items) {
      const current = unitsByProduct.get(item.productId) ?? {
        name: item.name,
        units: 0,
      }
      current.units += item.quantity
      unitsByProduct.set(item.productId, current)
    }
  }

  const topProducts = Array.from(unitsByProduct.values())
    .sort((a, b) => b.units - a.units)
    .slice(0, 5)

  const maxUnits = topProducts[0]?.units ?? 0

  return (
    <>
      <PageHeader
        title="Overview"
        description="A live snapshot of sales, stock, and customers."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/admin/orders">View orders</Link>
            </Button>
            <Button asChild>
              <Link href="/admin/products/new">
                <Plus className="h-4 w-4" />
                Add product
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue"
          value={formatPrice(revenue)}
          hint={`${paidOrders.length} paid orders`}
          icon={CircleDollarSign}
          tone="positive"
        />
        <StatCard
          label="Orders"
          value={orders.length}
          hint={`${pendingOrders} waiting to be processed`}
          icon={ShoppingBag}
          tone={pendingOrders > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Customers"
          value={users.length}
          hint={`${activeCustomers} active accounts`}
          icon={Users}
        />
        <StatCard
          label="Active products"
          value={activeProducts}
          hint={`${products.length} products in the catalogue`}
          icon={Package}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-white/10 bg-zinc-900/60 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Recent orders</h2>
              <p className="text-xs text-zinc-500">The latest activity in your store.</p>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs text-zinc-400 transition-colors hover:text-white"
            >
              All orders
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => (
                <TableRow key={order.id} className="border-white/10">
                  <TableCell>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium text-white hover:underline"
                    >
                      {order.id.replace("ord_", "#")}
                    </Link>
                  </TableCell>
                  <TableCell className="text-zinc-300">{order.customerName}</TableCell>
                  <TableCell className="text-zinc-400">
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell className="text-right text-zinc-200">
                    {formatPrice(order.total)}
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>

        <section className="rounded-xl border border-white/10 bg-zinc-900/60">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Low stock</h2>
              <p className="text-xs text-zinc-500">Restock before these sell out.</p>
            </div>
            <AlertTriangle className="h-4 w-4 text-amber-300" />
          </div>

          {lowStock.length === 0 ? (
            <p className="p-5 text-sm text-zinc-500">
              Everything is well stocked right now.
            </p>
          ) : (
            <ul className="divide-y divide-white/10">
              {lowStock.map((product) => (
                <li key={product.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-200">
                      {product.name}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {product.stock === 0
                        ? "Out of stock"
                        : `${product.stock} left in stock`}
                    </p>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/admin/products/${product.id}`}>Edit</Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-white/10 bg-zinc-900/60">
          <div className="border-b border-white/10 px-5 py-4">
            <h2 className="text-sm font-semibold text-white">Best sellers</h2>
            <p className="text-xs text-zinc-500">Units sold across non-cancelled orders.</p>
          </div>

          {topProducts.length === 0 ? (
            <p className="p-5 text-sm text-zinc-500">No sales recorded yet.</p>
          ) : (
            <ul className="space-y-4 p-5">
              {topProducts.map((product) => (
                <li key={product.name} className="space-y-2">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate text-zinc-200">{product.name}</span>
                    <span className="shrink-0 text-xs text-zinc-500">
                      {product.units} sold
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-white/70"
                      style={{
                        width: `${maxUnits ? (product.units / maxUnits) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-white/10 bg-zinc-900/60">
          <div className="border-b border-white/10 px-5 py-4">
            <h2 className="text-sm font-semibold text-white">Order pipeline</h2>
            <p className="text-xs text-zinc-500">Where your open orders stand.</p>
          </div>
          <ul className="divide-y divide-white/10">
            {(["pending", "processing", "shipped", "delivered"] as const).map(
              (status) => {
                const count = orders.filter((order) => order.status === status).length
                return (
                  <li
                    key={status}
                    className="flex items-center justify-between px-5 py-3.5"
                  >
                    <OrderStatusBadge status={status} />
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-zinc-200">{count}</span>
                      <Link
                        href={`/admin/orders?status=${status}`}
                        className="text-xs text-zinc-500 transition-colors hover:text-white"
                      >
                        View
                      </Link>
                    </div>
                  </li>
                )
              }
            )}
          </ul>
        </section>
      </div>

      <p className="mt-8 text-xs text-zinc-600">
        Store data lives in <code className="text-zinc-500">data/store.json</code>.
        Use a managed database before deploying to a serverless host.
      </p>
    </>
  )
}
