import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Mail, MapPin, Phone, UserRound } from "lucide-react"
import { Button } from "@/app/components/ui/button"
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
import {
  OrderSourceBadge,
  OrderStatusBadge,
} from "@/app/admin/components/status-badge"
import { WhatsAppIcon } from "@/app/components/icons"
import { getOrder } from "@/app/lib/store"
import { buildWhatsAppUrl } from "@/app/lib/whatsapp"
import { formatDateTime, formatPrice } from "@/app/lib/utils"

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const order = await getOrder(id)

  if (!order) notFound()

  const customerWhatsAppUrl = order.customerPhone
    ? buildWhatsAppUrl(
        order.customerPhone,
        `Hi ${order.customerName}, I'm following up on your Sixth Sense order ${order.id.replace(
          "ord_",
          "#"
        )}.`
      )
    : null

  return (
    <>
      <PageHeader
        title={`Order ${order.id.replace("ord_", "#")}`}
        description={`Placed ${formatDateTime(order.createdAt)}`}
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/orders">
              <ArrowLeft className="h-4 w-4" />
              Back to orders
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-white/10 bg-zinc-900/60">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-white">Items</h2>
                <p className="text-xs text-zinc-500">
                  {order.items.reduce((total, item) => total + item.quantity, 0)}{" "}
                  units in this order
                </p>
              </div>
              <div className="flex items-center gap-2">
                <OrderStatusBadge status={order.status} />
                <OrderSourceBadge source={order.source} />
              </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={`${order.id}-${item.productId}`} className="border-white/10">
                    <TableCell className="text-zinc-200">{item.name}</TableCell>
                    <TableCell className="text-right text-zinc-400">
                      {formatPrice(item.price)}
                    </TableCell>
                    <TableCell className="text-right text-zinc-300">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-right text-zinc-200">
                      {formatPrice(item.price * item.quantity)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="space-y-2 border-t border-white/10 px-5 py-4 text-sm">
              <div className="flex items-center justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-zinc-400">
                <span>Shipping</span>
                <span>
                  {order.shipping === 0 ? "Free" : formatPrice(order.shipping)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-2 font-semibold text-white">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-zinc-900/60 p-5">
            <h2 className="text-sm font-semibold text-white">Update status</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Changing the status updates the order immediately.
            </p>
            <div className="mt-4 max-w-xs">
              <OrderStatusForm orderId={order.id} status={order.status} />
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border border-white/10 bg-zinc-900/60 p-5">
            <h2 className="text-sm font-semibold text-white">Customer</h2>
            <div className="mt-4 space-y-3 text-sm">
              <p className="flex items-center gap-2 text-zinc-200">
                <UserRound className="h-4 w-4 text-zinc-500" />
                {order.customerName}
              </p>
              {order.customerEmail ? (
                <a
                  href={`mailto:${order.customerEmail}`}
                  className="flex items-center gap-2 break-all text-zinc-400 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-zinc-500" />
                  {order.customerEmail}
                </a>
              ) : null}
              {order.customerPhone ? (
                <>
                  <p className="flex items-center gap-2 text-zinc-400">
                    <Phone className="h-4 w-4 shrink-0 text-zinc-500" />
                    {order.customerPhone}
                  </p>
                  {customerWhatsAppUrl ? (
                    <a
                      href={customerWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-[#25D366] transition-colors hover:text-[#1fb958]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      Chat on WhatsApp
                    </a>
                  ) : null}
                </>
              ) : null}
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-zinc-900/60 p-5">
            <h2 className="text-sm font-semibold text-white">Shipping address</h2>
            <div className="mt-3 flex gap-2 text-sm text-zinc-400">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
              <address className="not-italic leading-relaxed">
                {order.shippingAddress.line1}
                <br />
                {order.shippingAddress.city}
                {order.shippingAddress.postalCode
                  ? `, ${order.shippingAddress.postalCode}`
                  : ""}
                <br />
                {order.shippingAddress.country}
              </address>
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-zinc-900/60 p-5 text-xs text-zinc-500">
            Order ID: <span className="text-zinc-300">{order.id}</span>
            <br />
            Customer ID: <span className="text-zinc-300">{order.customerId}</span>
          </section>
        </div>
      </div>
    </>
  )
}
