"use client"

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import type { Product } from "@/app/lib/types"

export interface CartItem {
  productId: string
  name: string
  price: number
  image: string
  stock: number
  quantity: number
}

type AddableProduct = Pick<
  Product,
  "id" | "name" | "price" | "image" | "stock"
>

interface CartSnapshot {
  items: CartItem[]
  hydrated: boolean
}

interface CartContextValue {
  items: CartItem[]
  itemCount: number
  subtotal: number
  hydrated: boolean
  addItem: (product: AddableProduct, quantity?: number) => void
  removeItem: (productId: string) => void
  setQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
}

const STORAGE_KEY = "sixthsense_cart_v1"
const EMPTY_ITEMS: CartItem[] = []
const SERVER_SNAPSHOT: CartSnapshot = { items: EMPTY_ITEMS, hydrated: false }

const listeners = new Set<() => void>()
let hydrated = false
let snapshot: CartSnapshot | null = null

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false
  const item = value as Partial<CartItem>
  return (
    typeof item.productId === "string" &&
    typeof item.name === "string" &&
    typeof item.price === "number" &&
    typeof item.image === "string" &&
    typeof item.stock === "number" &&
    typeof item.quantity === "number"
  )
}

function readItems(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_ITEMS
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : EMPTY_ITEMS
  } catch {
    return EMPTY_ITEMS
  }
}

function getSnapshot(): CartSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT
  if (!snapshot) {
    snapshot = {
      items: hydrated ? readItems() : EMPTY_ITEMS,
      hydrated,
    }
  }
  return snapshot
}

function getServerSnapshot(): CartSnapshot {
  return SERVER_SNAPSHOT
}

function emit() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)

  if (!hydrated) {
    hydrated = true
    snapshot = { items: readItems(), hydrated: true }
    emit()
  }

  function onStorage(event: StorageEvent) {
    if (event.key !== STORAGE_KEY) return
    snapshot = { items: readItems(), hydrated: true }
    emit()
  }

  window.addEventListener("storage", onStorage)

  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

function updateItems(mutate: (current: CartItem[]) => CartItem[]) {
  const next = mutate(getSnapshot().items)
  hydrated = true
  snapshot = { items: next, hydrated: true }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage may be unavailable in private browsing.
  }

  emit()
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const { items, hydrated: isHydrated } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )

  function addItem(product: AddableProduct, quantity = 1) {
    if (product.stock <= 0) return

    updateItems((current) => {
      const existing = current.find((item) => item.productId === product.id)
      if (existing) {
        return current.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + quantity, product.stock),
                stock: product.stock,
                price: product.price,
                name: product.name,
                image: product.image,
              }
            : item
        )
      }

      return [
        ...current,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          stock: product.stock,
          quantity: Math.min(quantity, product.stock),
        },
      ]
    })
  }

  function removeItem(productId: string) {
    updateItems((current) =>
      current.filter((item) => item.productId !== productId)
    )
  }

  function setQuantity(productId: string, quantity: number) {
    updateItems((current) =>
      current
        .map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity: Math.max(0, Math.min(quantity, item.stock)),
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  function clearCart() {
    updateItems(() => [])
  }

  const itemCount = items.reduce((total, item) => total + item.quantity, 0)
  const subtotal =
    Math.round(
      items.reduce((total, item) => total + item.price * item.quantity, 0) * 100
    ) / 100

  const value: CartContextValue = {
    items,
    itemCount,
    subtotal,
    hydrated: isHydrated,
    addItem,
    removeItem,
    setQuantity,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used inside a CartProvider.")
  }
  return context
}
