"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { useActionState } from "react"
import { Button } from "@/app/components/ui/button"
import { Input } from "@/app/components/ui/input"
import { Label } from "@/app/components/ui/label"
import { Textarea } from "@/app/components/ui/textarea"
import { WhatsAppIcon } from "@/app/components/icons"
import { useCart } from "@/app/lib/cart"
import { startWhatsAppOrderAction } from "@/app/cart/actions"
import { formatPrice } from "@/app/lib/utils"

interface PickupOption {
  id: string
  label: string
  fee?: number
}

export function CartView({ whatsappReady }: { whatsappReady: boolean }) {
  const {
    items,
    itemCount,
    subtotal,
    hydrated,
    setQuantity,
    removeItem,
    clearCart,
  } = useCart()
  const [state, formAction, pending] = useActionState(
    startWhatsAppOrderAction,
    {}
  )
  const navigated = useRef(false)
  const [deliveryMethod, setDeliveryMethod] = useState<"standard" | "agent" | "doorstep">("standard")
  const [pickupSearch, setPickupSearch] = useState("")
  const [pickupOptions, setPickupOptions] = useState<PickupOption[]>([])
  const [pickupLoading, setPickupLoading] = useState(false)
  const [pickupConfigured, setPickupConfigured] = useState(true)
  const [pickupError, setPickupError] = useState<string | null>(null)
  const [selectedPickup, setSelectedPickup] = useState<PickupOption | null>(null)

  useEffect(() => {
    if (deliveryMethod === "standard") {
      return
    }

    let cancelled = false
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setPickupLoading(true)
      setPickupError(null)
      try {
        const endpoint =
          deliveryMethod === "agent"
            ? "/api/pickup-mtaani/agents"
            : "/api/pickup-mtaani/doorstep-destinations"
        const query = pickupSearch.trim()
          ? `?search=${encodeURIComponent(pickupSearch.trim())}`
          : ""
        const res = await fetch(`${endpoint}${query}`, {
          signal: controller.signal,
        })
        const data = (await res.json()) as {
          configured?: boolean
          error?: string
          items?: Array<Record<string, unknown>>
        }
        if (cancelled) return
        setPickupConfigured(data.configured !== false)
        if (!res.ok || data.error) {
          setPickupError(data.error ?? "Unable to load Pickup Mtaani options.")
          setPickupOptions([])
          return
        }
        const mapped: PickupOption[] = (data.items ?? []).map((item) => {
          const id = String(item.id ?? "")
          const name = String(
            item.name ?? item.business_name ?? item.location_name ?? `Option ${id}`
          )
          const area = item.area ? ` (${String(item.area)})` : ""
          const rawFee = item.delivery_fee ?? item.fee
          const fee =
            typeof rawFee === "number" && Number.isFinite(rawFee)
              ? rawFee
              : undefined
          return { id, label: `${name}${area}`, fee }
        })
        setPickupOptions(mapped)
      } catch (err) {
        if (cancelled || (err instanceof Error && err.name === "AbortError")) return
        setPickupError("Unable to load Pickup Mtaani options.")
      } finally {
        if (!cancelled) setPickupLoading(false)
      }
    }, 250)

    return () => {
      cancelled = true
      controller.abort()
      clearTimeout(timer)
    }
  }, [deliveryMethod, pickupSearch])

  useEffect(() => {
    if (!state.whatsappUrl || navigated.current) return
    navigated.current = true
    clearCart()
    window.location.assign(state.whatsappUrl)
  }, [state.whatsappUrl, clearCart])

  if (!hydrated) {
    return (
      <div className="rounded-xl border border-white/10 bg-zinc-900/60 px-6 py-20 text-center text-sm text-zinc-500">
        Loading your cart...
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-zinc-900/60 px-6 py-20 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5">
          <ShoppingBag className="h-5 w-5 text-zinc-400" />
        </div>
        <h2 className="font-display mt-4 text-3xl uppercase tracking-wide text-white">
          Your cart is empty
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Add a piece from the latest drop to start an order.
        </p>
        <Button asChild className="font-display mt-6 text-lg uppercase tracking-[0.12em]">
          <Link href="/products">Shop the collection</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
      <div className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900/60">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="font-display text-2xl uppercase tracking-wide text-white">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </h2>
            <p className="text-xs text-zinc-500">
              Review your pieces before sending the order.
            </p>
          </div>
        </div>

        <ul className="divide-y divide-white/10">
          {items.map((item) => (
            <li
              key={item.productId}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-display text-lg uppercase tracking-wide text-white">
                  {item.name}
                </p>
                <p className="text-xs text-zinc-500">
                  {formatPrice(item.price)} each
                </p>
                {item.stock <= 5 ? (
                  <p className="mt-1 text-xs text-amber-300">
                    Only {item.stock} left
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="flex items-center rounded-md border border-white/10">
                  <button
                    type="button"
                    onClick={() => setQuantity(item.productId, item.quantity - 1)}
                    className="inline-flex h-9 w-9 items-center justify-center text-zinc-400 transition-colors hover:text-white"
                    aria-label={`Decrease quantity of ${item.name}`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm text-white">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(item.productId, item.quantity + 1)}
                    disabled={item.quantity >= item.stock}
                    className="inline-flex h-9 w-9 items-center justify-center text-zinc-400 transition-colors hover:text-white disabled:opacity-40"
                    aria-label={`Increase quantity of ${item.name}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="w-20 text-right text-sm font-medium text-white">
                  {formatPrice(item.price * item.quantity)}
                </p>

                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-5 lg:sticky lg:top-24">
        <h2 className="font-display text-2xl uppercase tracking-wide text-white">Order summary</h2>

        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between text-zinc-400">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>Delivery</span>
            <span>
              {selectedPickup?.fee !== undefined
                ? formatPrice(selectedPickup.fee)
                : "Confirmed on WhatsApp"}
            </span>
          </div>
          <div className="font-display flex justify-between border-t border-white/10 pt-2 text-2xl uppercase tracking-wide text-white">
            <span>Total</span>
            <span>
              {formatPrice(subtotal + (selectedPickup?.fee ?? 0))}
            </span>
          </div>
        </div>

        <form action={formAction} className="mt-6 space-y-4">
          <input type="hidden" name="deliveryMethod" value={deliveryMethod} />
          <input type="hidden" name="pickupMtaaniId" value={selectedPickup?.id ?? ""} />
          <input type="hidden" name="pickupMtaaniLabel" value={selectedPickup?.label ?? ""} />
          <input
            type="hidden"
            name="pickupMtaaniFee"
            value={selectedPickup?.fee !== undefined ? String(selectedPickup.fee) : ""}
          />
          <input
            type="hidden"
            name="items"
            value={JSON.stringify(
              items.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
              }))
            )}
          />

          {state.error ? (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
              {state.error}
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" name="name" required placeholder="Your name" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">WhatsApp number</Label>
            <Input
              id="phone"
              name="phone"
              required
              inputMode="tel"
              placeholder="254712345678"
            />
            <p className="text-[11px] text-zinc-500">
              Include the country code. We use this to confirm your order.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email (optional)</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="address">Delivery address</Label>
              <Input
                id="address"
                name="address"
                required
                placeholder="Street, building, house"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">Town / city</Label>
              <Input id="city" name="city" required placeholder="Nairobi" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Delivery method</Label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "standard", label: "WhatsApp" },
                  { id: "agent", label: "PM Agent" },
                  { id: "doorstep", label: "PM Doorstep" },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setDeliveryMethod(option.id)
                    setSelectedPickup(null)
                    setPickupOptions([])
                    setPickupError(null)
                    setPickupSearch("")
                  }}
                  className={
                    deliveryMethod === option.id
                      ? "min-w-0 rounded-md border border-white bg-white px-1.5 py-2 text-[11px] font-medium leading-tight text-black sm:px-2.5 sm:text-xs"
                      : "min-w-0 rounded-md border border-white/15 bg-black/40 px-1.5 py-2 text-[11px] font-medium leading-tight text-zinc-300 hover:border-white/40 sm:px-2.5 sm:text-xs"
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {deliveryMethod !== "standard" ? (
            <div className="space-y-2 rounded-lg border border-white/10 bg-black/40 p-3">
              <Label htmlFor="pickup-search">
                {deliveryMethod === "agent"
                  ? "Search Pickup Mtaani Agent"
                  : "Search Doorstep Destination"}
              </Label>
              <Input
                id="pickup-search"
                value={pickupSearch}
                onChange={(e) => setPickupSearch(e.target.value)}
                placeholder={
                  deliveryMethod === "agent"
                    ? "e.g. CBD, Westlands, Roysambu..."
                    : "e.g. Kilimani, Kileleshwa..."
                }
              />
              {!pickupConfigured ? (
                <p className="text-xs text-amber-300">
                  Pickup Mtaani API keys are not configured yet. You can still place your order on WhatsApp.
                </p>
              ) : pickupLoading ? (
                <p className="text-xs text-zinc-400">Loading Pickup Mtaani options...</p>
              ) : pickupError ? (
                <p className="text-xs text-rose-300">{pickupError}</p>
              ) : pickupOptions.length > 0 ? (
                <select
                  aria-label="Select Pickup Mtaani destination"
                  className="w-full rounded-md border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white"
                  value={selectedPickup?.id ?? ""}
                  onChange={(e) => {
                    const match =
                      pickupOptions.find((o) => o.id === e.target.value) ?? null
                    setSelectedPickup(match)
                  }}
                >
                  <option value="">Select a location...</option>
                  {pickupOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                      {opt.fee !== undefined ? ` — ${formatPrice(opt.fee)}` : ""}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-xs text-zinc-400">No matching locations found.</p>
              )}
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="note">Order note (optional)</Label>
            <Textarea
              id="note"
              name="note"
              rows={3}
              placeholder="Sizes, colours, delivery instructions..."
            />
          </div>

          <Button
            type="submit"
            className="font-display w-full bg-[#25D366] text-lg uppercase tracking-[0.12em] text-black hover:bg-[#20bd5a]"
            size="lg"
            disabled={pending || !whatsappReady}
          >
            <WhatsAppIcon className="h-4 w-4" />
            {pending ? "Preparing order..." : "Order on WhatsApp"}
          </Button>

          {!whatsappReady ? (
            <p className="text-center text-xs text-amber-300">
              WhatsApp ordering is not configured yet.
            </p>
          ) : (
            <p className="text-center text-xs text-zinc-500">
              Your order is saved and WhatsApp opens with the details filled in.
            </p>
          )}
        </form>
      </div>
    </div>
  )
}
