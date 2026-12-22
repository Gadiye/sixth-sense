import Image from "next/image"
import Link from "next/link"
import { Pencil, Plus, Search } from "lucide-react"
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
import { deleteProductAction } from "@/app/admin/actions"
import { DeleteProductButton } from "@/app/admin/components/delete-product-button"
import { PageHeader } from "@/app/admin/components/page-header"
import {
  ProductStatusBadge,
  StockBadge,
} from "@/app/admin/components/status-badge"
import { getProducts } from "@/app/lib/store"
import { formatDate, formatPrice } from "@/app/lib/utils"

const filterOptions = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "draft", label: "Drafts" },
  { value: "out", label: "Out of stock" },
] as const

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string
    status?: string
    created?: string
    updated?: string
    deleted?: string
  }>
}) {
  const params = await searchParams
  const q = (params.q ?? "").trim()
  const status = filterOptions.some((option) => option.value === params.status)
    ? params.status
    : "all"

  const allProducts = await getProducts({ includeInactive: true })
  let products = allProducts

  if (q) {
    const needle = q.toLowerCase()
    products = products.filter(
      (product) =>
        product.name.toLowerCase().includes(needle) ||
        product.category.toLowerCase().includes(needle)
    )
  }

  if (status === "active") products = products.filter((product) => product.active)
  if (status === "draft") products = products.filter((product) => !product.active)
  if (status === "out") products = products.filter((product) => product.stock === 0)

  const activeCount = allProducts.filter((product) => product.active).length
  const outOfStockCount = allProducts.filter((product) => product.stock === 0).length
  const lowStockCount = allProducts.filter(
    (product) => product.active && product.stock > 0 && product.stock <= 5
  ).length
  const inventoryValue = allProducts.reduce(
    (total, product) => total + product.price * product.stock,
    0
  )

  const notice = params.created
    ? "Product created."
    : params.updated
      ? "Product updated."
      : params.deleted
        ? "Product deleted."
        : null

  return (
    <>
      <PageHeader
        title="Products"
        description="Add new drops, update stock, and control what appears in the store."
        actions={
          <Button asChild>
            <Link href="/admin/products/new">
              <Plus className="h-4 w-4" />
              Add product
            </Link>
          </Button>
        }
      />

      {notice ? (
        <div className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {notice}
        </div>
      ) : null}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-4">
          <p className="text-xs uppercase tracking-wider text-zinc-500">Products</p>
          <p className="mt-1 text-2xl font-semibold text-white">{allProducts.length}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-4">
          <p className="text-xs uppercase tracking-wider text-zinc-500">Active</p>
          <p className="mt-1 text-2xl font-semibold text-white">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-4">
          <p className="text-xs uppercase tracking-wider text-zinc-500">Needs restock</p>
          <p className="mt-1 text-2xl font-semibold text-white">
            {outOfStockCount + lowStockCount}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {outOfStockCount} out of stock
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-4">
          <p className="text-xs uppercase tracking-wider text-zinc-500">
            Inventory value
          </p>
          <p className="mt-1 text-2xl font-semibold text-white">
            {formatPrice(inventoryValue)}
          </p>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form action="/admin/products" className="flex w-full max-w-md gap-2">
          {status !== "all" ? (
            <input type="hidden" name="status" value={status} />
          ) : null}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Search products or categories"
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
                ? `/admin/products${q ? `?q=${encodeURIComponent(q)}` : ""}`
                : `/admin/products?status=${option.value}${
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
              <TableHead>Product</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Added</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id} className="border-white/10">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="block truncate text-sm font-medium text-white hover:underline"
                      >
                        {product.name}
                      </Link>
                      <p className="truncate text-xs text-zinc-500">
                        {product.category}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-zinc-200">
                  {formatPrice(product.price)}
                </TableCell>
                <TableCell>
                  <StockBadge stock={product.stock} />
                </TableCell>
                <TableCell>
                  <ProductStatusBadge active={product.active} />
                </TableCell>
                <TableCell className="text-zinc-400">
                  {formatDate(product.createdAt)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button asChild size="icon" variant="ghost">
                      <Link
                        href={`/admin/products/${product.id}`}
                        title={`Edit ${product.name}`}
                        aria-label={`Edit ${product.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                    </Button>
                    <form action={deleteProductAction}>
                      <input type="hidden" name="id" value={product.id} />
                      <DeleteProductButton name={product.name} />
                    </form>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {products.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-zinc-400">No products match this view.</p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/admin/products">Clear filters</Link>
            </Button>
          </div>
        ) : null}
      </div>

      <p className="mt-4 text-xs text-zinc-600">
        Showing {products.length} of {allProducts.length} products.
      </p>
    </>
  )
}
