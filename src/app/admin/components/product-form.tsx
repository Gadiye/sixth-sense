"use client"

import { useActionState } from "react"
import Link from "next/link"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/app/components/ui/button"
import { Input } from "@/app/components/ui/input"
import { Label } from "@/app/components/ui/label"
import { Textarea } from "@/app/components/ui/textarea"
import type { ActionState, Product } from "@/app/lib/types"

export function ProductForm({
  action,
  product,
  submitLabel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  product?: Product
  submitLabel: string
}) {
  const [state, formAction, pending] = useActionState(action, {})

  return (
    <form action={formAction} className="space-y-6">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      {state.error ? (
        <div className="flex items-start gap-3 rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{state.error}</p>
        </div>
      ) : null}

      <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-5 sm:p-6">
        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name">Product name</Label>
            <Input
              id="name"
              name="name"
              required
              minLength={2}
              maxLength={120}
              defaultValue={product?.name}
              placeholder="e.g. Urban Night Hoodie"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                name="category"
                maxLength={60}
                defaultValue={product?.category}
                placeholder="Hoodies"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image">Image path or URL</Label>
              <Input
                id="image"
                name="image"
                defaultValue={product?.image ?? "/placeholder.svg"}
                placeholder="/placeholder.svg"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                name="price"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                required
                defaultValue={product ? product.price.toFixed(2) : ""}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">Stock</Label>
              <Input
                id="stock"
                name="stock"
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                required
                defaultValue={product?.stock ?? 0}
                placeholder="0"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              rows={5}
              maxLength={600}
              defaultValue={product?.description}
              placeholder="Describe the fit, fabric, and details."
            />
            <p className="text-xs text-zinc-500">
              Up to 600 characters. Shown on the product card in the store.
            </p>
          </div>

          <label className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4">
            <input
              type="checkbox"
              name="active"
              defaultChecked={product?.active ?? true}
              className="mt-0.5 h-4 w-4 rounded border-white/20 bg-black accent-white"
            />
            <span>
              <span className="block text-sm font-medium text-white">
                Visible in the store
              </span>
              <span className="block text-xs text-zinc-500">
                Turn this off to keep the product as a draft.
              </span>
            </span>
          </label>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button asChild variant="outline">
          <Link href="/admin/products">Cancel</Link>
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  )
}
