import Link from "next/link"
import { Ban, CheckCircle2, Search, UserRound, Users } from "lucide-react"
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
import { setUserActiveAction } from "@/app/admin/actions"
import { PageHeader } from "@/app/admin/components/page-header"
import { StatCard } from "@/app/admin/components/stat-card"
import { UserStatusBadge } from "@/app/admin/components/status-badge"
import { getOrders, getUsers } from "@/app/lib/store"
import { formatDate, formatPrice } from "@/app/lib/utils"

const filterOptions = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
] as const

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>
}) {
  const params = await searchParams
  const q = (params.q ?? "").trim()
  const status = filterOptions.some((option) => option.value === params.status)
    ? params.status
    : "all"

  const [users, orders] = await Promise.all([getUsers(), getOrders()])

  const userStats = new Map(
    users.map((user) => {
      const userOrders = orders.filter((order) => order.customerId === user.id)
      const paidOrders = userOrders.filter((order) => order.status !== "cancelled")
      return [
        user.id,
        {
          orders: userOrders.length,
          spent: paidOrders.reduce((total, order) => total + order.total, 0),
        },
      ] as const
    })
  )

  let filtered = users

  if (status === "active") filtered = filtered.filter((user) => user.active)
  if (status === "blocked") filtered = filtered.filter((user) => !user.active)

  if (q) {
    const needle = q.toLowerCase()
    filtered = filtered.filter(
      (user) =>
        user.name.toLowerCase().includes(needle) ||
        user.email.toLowerCase().includes(needle)
    )
  }

  const activeCount = users.filter((user) => user.active).length
  const repeatCustomers = users.filter(
    (user) => (userStats.get(user.id)?.orders ?? 0) > 1
  ).length
  const lifetimeRevenue = users.reduce(
    (total, user) => total + (userStats.get(user.id)?.spent ?? 0),
    0
  )

  return (
    <>
      <PageHeader
        title="Customers"
        description="See who is buying, how much they have spent, and control account access."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Customers" value={users.length} icon={Users} />
        <StatCard
          label="Active accounts"
          value={activeCount}
          icon={CheckCircle2}
          tone="positive"
        />
        <StatCard
          label="Repeat customers"
          value={repeatCustomers}
          hint="More than one order"
          icon={UserRound}
        />
        <StatCard
          label="Lifetime revenue"
          value={formatPrice(lifetimeRevenue)}
          hint="Excluding cancelled orders"
          icon={CheckCircle2}
        />
      </div>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form action="/admin/users" className="flex w-full max-w-md gap-2">
          {status !== "all" ? (
            <input type="hidden" name="status" value={status} />
          ) : null}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Search name or email"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap gap-2">
          {filterOptions.map((option) => {
            const href =
              option.value === "all"
                ? `/admin/users${q ? `?q=${encodeURIComponent(q)}` : ""}`
                : `/admin/users?status=${option.value}${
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
              <TableHead>Customer</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead className="text-right">Spent</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Access</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((user) => {
              const stats = userStats.get(user.id) ?? { orders: 0, spent: 0 }
              return (
                <TableRow key={user.id} className="border-white/10">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xs font-semibold text-zinc-300">
                        {initials(user.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">
                          {user.name}
                        </p>
                        <a
                          href={`mailto:${user.email}`}
                          className="truncate text-xs text-zinc-500 transition-colors hover:text-zinc-300"
                        >
                          {user.email}
                        </a>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-zinc-400">
                    {formatDate(user.joinedAt)}
                  </TableCell>
                  <TableCell className="text-zinc-300">{stats.orders}</TableCell>
                  <TableCell className="text-right text-zinc-200">
                    {formatPrice(stats.spent)}
                  </TableCell>
                  <TableCell>
                    <UserStatusBadge active={user.active} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <form action={setUserActiveAction}>
                        <input type="hidden" name="id" value={user.id} />
                        <input
                          type="hidden"
                          name="active"
                          value={user.active ? "false" : "true"}
                        />
                        <button
                          type="submit"
                          className={
                            user.active
                              ? "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                              : "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-zinc-400 transition-colors hover:bg-emerald-500/10 hover:text-emerald-300"
                          }
                        >
                          {user.active ? (
                            <>
                              <Ban className="h-3.5 w-3.5" />
                              Block
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Unblock
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>

        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-zinc-400">No customers match this view.</p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/admin/users">Clear filters</Link>
            </Button>
          </div>
        ) : null}
      </div>

      <p className="mt-4 text-xs text-zinc-600">
        Showing {filtered.length} of {users.length} customers.
      </p>
    </>
  )
}
