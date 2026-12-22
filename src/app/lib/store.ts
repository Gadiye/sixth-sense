import { randomUUID } from "node:crypto"
import { promises as fs } from "node:fs"
import path from "node:path"
import type {
  Order,
  OrderItem,
  OrderStatus,
  Product,
  StoreData,
  StoreSettings,
  UserAccount,
  WhatsAppMessage,
} from "@/app/lib/types"
import {
  DEFAULT_SETTINGS,
} from "@/app/lib/types"

const DATA_DIR = path.join(process.cwd(), "data")
const DATA_FILE = path.join(DATA_DIR, "store.json")
const TEMP_FILE = path.join(DATA_DIR, "store.json.tmp")

export type ProductInput = Pick<
  Product,
  "name" | "category" | "description" | "price" | "image" | "stock" | "active"
>

export interface WhatsAppOrderInput {
  name: string
  phone: string
  email: string
  address: string
  city: string
  note: string
  items: Array<{ productId: string; quantity: number }>
}

export type CreateWhatsAppOrderResult =
  | { order: Order; error?: never }
  | { error: string; order?: never }

function seedStore(): StoreData {
  const products: Product[] = [
    {
      id: "prod_1",
      name: "Urban Night Hoodie",
      category: "Hoodies",
      description: "Heavyweight black hoodie with a reflective Sixth Sense chest print.",
      price: 89.99,
      image: "/placeholder.svg",
      stock: 12,
      active: true,
      createdAt: "2026-09-12T09:00:00.000Z",
      updatedAt: "2026-11-28T09:00:00.000Z",
    },
    {
      id: "prod_2",
      name: "Street Culture Tee",
      category: "T-Shirts",
      description: "Boxy oversized tee made from 240gsm combed cotton.",
      price: 39.99,
      image: "/placeholder.svg",
      stock: 24,
      active: true,
      createdAt: "2026-09-12T09:05:00.000Z",
      updatedAt: "2026-11-28T09:05:00.000Z",
    },
    {
      id: "prod_3",
      name: "Midnight Cargo Pants",
      category: "Pants",
      description: "Relaxed cargo pants with six utility pockets and adjustable hems.",
      price: 119.99,
      image: "/placeholder.svg",
      stock: 8,
      active: true,
      createdAt: "2026-10-01T10:00:00.000Z",
      updatedAt: "2026-11-30T10:00:00.000Z",
    },
    {
      id: "prod_4",
      name: "Neon Logo Cap",
      category: "Accessories",
      description: "Six-panel cap with an embroidered neon logo and adjustable strap.",
      price: 29.99,
      image: "/placeholder.svg",
      stock: 3,
      active: true,
      createdAt: "2026-10-18T11:00:00.000Z",
      updatedAt: "2026-12-02T11:00:00.000Z",
    },
    {
      id: "prod_5",
      name: "Sixth Sense Tote",
      category: "Accessories",
      description: "Heavy canvas tote for everyday carry.",
      price: 24.99,
      image: "/placeholder.svg",
      stock: 0,
      active: true,
      createdAt: "2026-10-18T11:10:00.000Z",
      updatedAt: "2026-12-05T11:10:00.000Z",
    },
    {
      id: "prod_6",
      name: "Shadow Bomber Jacket",
      category: "Jackets",
      description: "Water-resistant bomber with a satin finish and quilted lining.",
      price: 149.99,
      image: "/placeholder.svg",
      stock: 5,
      active: true,
      createdAt: "2026-11-02T08:30:00.000Z",
      updatedAt: "2026-12-04T08:30:00.000Z",
    },
    {
      id: "prod_7",
      name: "Reflector Zip Hoodie",
      category: "Hoodies",
      description: "Full-zip hoodie with reflective piping. Coming soon.",
      price: 109.99,
      image: "/placeholder.svg",
      stock: 18,
      active: false,
      createdAt: "2026-11-25T14:00:00.000Z",
      updatedAt: "2026-12-06T14:00:00.000Z",
    },
  ]

  const users: UserAccount[] = [
    {
      id: "user_1",
      name: "Amina Wanjiku",
      email: "amina.wanjiku@example.com",
      joinedAt: "2026-02-14T10:15:00.000Z",
      active: true,
    },
    {
      id: "user_2",
      name: "Brian Otieno",
      email: "brian.otieno@example.com",
      joinedAt: "2026-03-02T13:40:00.000Z",
      active: true,
    },
    {
      id: "user_3",
      name: "Chantal Mwangi",
      email: "chantal.mwangi@example.com",
      joinedAt: "2026-04-18T08:05:00.000Z",
      active: true,
    },
    {
      id: "user_4",
      name: "David Kim",
      email: "david.kim@example.com",
      joinedAt: "2026-06-05T16:20:00.000Z",
      active: true,
    },
    {
      id: "user_5",
      name: "Esther Njeri",
      email: "esther.njeri@example.com",
      joinedAt: "2026-08-21T11:45:00.000Z",
      active: false,
    },
    {
      id: "user_6",
      name: "Peter Mwangi",
      email: "peter.mwangi@example.com",
      joinedAt: "2026-10-09T09:30:00.000Z",
      active: true,
    },
  ]

  const orders: Order[] = [
    {
      id: "ord_1001",
      customerId: "user_2",
      customerName: "Brian Otieno",
      customerEmail: "brian.otieno@example.com",
      items: [
        { productId: "prod_1", name: "Urban Night Hoodie", price: 89.99, quantity: 1 },
        { productId: "prod_2", name: "Street Culture Tee", price: 39.99, quantity: 2 },
      ],
      subtotal: 169.97,
      shipping: 0,
      total: 169.97,
      status: "delivered",
      createdAt: "2026-11-20T10:12:00.000Z",
      shippingAddress: {
        line1: "12 Ngong Road",
        city: "Nairobi",
        country: "Kenya",
      },
    },
    {
      id: "ord_1002",
      customerId: "user_1",
      customerName: "Amina Wanjiku",
      customerEmail: "amina.wanjiku@example.com",
      items: [
        { productId: "prod_3", name: "Midnight Cargo Pants", price: 119.99, quantity: 1 },
      ],
      subtotal: 119.99,
      shipping: 0,
      total: 119.99,
      status: "processing",
      createdAt: "2026-11-29T15:32:00.000Z",
      shippingAddress: {
        line1: "48 Westlands Avenue",
        city: "Nairobi",
        country: "Kenya",
      },
    },
    {
      id: "ord_1003",
      customerId: "user_3",
      customerName: "Chantal Mwangi",
      customerEmail: "chantal.mwangi@example.com",
      items: [
        { productId: "prod_4", name: "Neon Logo Cap", price: 29.99, quantity: 2 },
        { productId: "prod_5", name: "Sixth Sense Tote", price: 24.99, quantity: 1 },
      ],
      subtotal: 84.97,
      shipping: 0,
      total: 84.97,
      status: "pending",
      createdAt: "2026-12-03T09:18:00.000Z",
      shippingAddress: {
        line1: "7 Karen Road",
        city: "Nairobi",
        country: "Kenya",
      },
    },
    {
      id: "ord_1004",
      customerId: "user_4",
      customerName: "David Kim",
      customerEmail: "david.kim@example.com",
      items: [
        { productId: "prod_6", name: "Shadow Bomber Jacket", price: 149.99, quantity: 1 },
      ],
      subtotal: 149.99,
      shipping: 0,
      total: 149.99,
      status: "shipped",
      createdAt: "2026-12-05T12:04:00.000Z",
      shippingAddress: {
        line1: "22 Mombasa Road",
        city: "Nairobi",
        country: "Kenya",
      },
    },
    {
      id: "ord_1005",
      customerId: "user_5",
      customerName: "Esther Njeri",
      customerEmail: "esther.njeri@example.com",
      items: [
        { productId: "prod_2", name: "Street Culture Tee", price: 39.99, quantity: 3 },
      ],
      subtotal: 119.97,
      shipping: 0,
      total: 119.97,
      status: "cancelled",
      createdAt: "2026-12-01T17:55:00.000Z",
      shippingAddress: {
        line1: "5 Kilimani Close",
        city: "Nairobi",
        country: "Kenya",
      },
    },
    {
      id: "ord_1006",
      customerId: "user_2",
      customerName: "Brian Otieno",
      customerEmail: "brian.otieno@example.com",
      items: [
        { productId: "prod_1", name: "Urban Night Hoodie", price: 89.99, quantity: 2 },
      ],
      subtotal: 179.98,
      shipping: 0,
      total: 179.98,
      status: "delivered",
      createdAt: "2026-12-06T08:44:00.000Z",
      shippingAddress: {
        line1: "12 Ngong Road",
        city: "Nairobi",
        country: "Kenya",
      },
    },
    {
      id: "ord_1007",
      customerId: "user_1",
      customerName: "Amina Wanjiku",
      customerEmail: "amina.wanjiku@example.com",
      items: [
        { productId: "prod_4", name: "Neon Logo Cap", price: 29.99, quantity: 1 },
      ],
      subtotal: 29.99,
      shipping: 0,
      total: 29.99,
      status: "pending",
      createdAt: "2026-12-08T11:26:00.000Z",
      shippingAddress: {
        line1: "48 Westlands Avenue",
        city: "Nairobi",
        country: "Kenya",
      },
    },
    {
      id: "ord_1008",
      customerId: "user_6",
      customerName: "Peter Mwangi",
      customerEmail: "peter.mwangi@example.com",
      items: [
        { productId: "prod_6", name: "Shadow Bomber Jacket", price: 149.99, quantity: 1 },
        { productId: "prod_3", name: "Midnight Cargo Pants", price: 119.99, quantity: 1 },
      ],
      subtotal: 269.98,
      shipping: 0,
      total: 269.98,
      status: "processing",
      createdAt: "2026-12-09T07:50:00.000Z",
      shippingAddress: {
        line1: "31 Riverside Drive",
        city: "Nairobi",
        country: "Kenya",
      },
    },
    {
      id: "ord_1009",
      customerId: "user_4",
      customerName: "David Kim",
      customerEmail: "david.kim@example.com",
      items: [
        { productId: "prod_2", name: "Street Culture Tee", price: 39.99, quantity: 1 },
        { productId: "prod_4", name: "Neon Logo Cap", price: 29.99, quantity: 1 },
      ],
      subtotal: 69.98,
      shipping: 0,
      total: 69.98,
      status: "delivered",
      createdAt: "2026-12-07T14:40:00.000Z",
      shippingAddress: {
        line1: "22 Mombasa Road",
        city: "Nairobi",
        country: "Kenya",
      },
    },
  ]

  return {
    products,
    orders,
    users,
    settings: {
      whatsapp: {
        ...DEFAULT_SETTINGS.whatsapp,
        cloud: { ...DEFAULT_SETTINGS.whatsapp.cloud },
      },
    },
    whatsappMessages: [],
  }
}

function normalizeStore(input: Partial<StoreData>): StoreData {
  const whatsapp = input.settings?.whatsapp

  return {
    products: input.products ?? [],
    orders: (input.orders ?? []).map((order) => ({
      ...order,
      source: order.source ?? "store",
    })),
    users: input.users ?? [],
    settings: {
      whatsapp: {
        ...DEFAULT_SETTINGS.whatsapp,
        ...whatsapp,
        cloud: {
          ...DEFAULT_SETTINGS.whatsapp.cloud,
          ...whatsapp?.cloud,
        },
      },
    },
    whatsappMessages: input.whatsappMessages ?? [],
  }
}

let queue: Promise<unknown> = Promise.resolve()

function runExclusive<T>(operation: () => Promise<T>): Promise<T> {
  const result = queue.then(operation, operation)
  queue = result.then(
    () => undefined,
    () => undefined
  )
  return result
}

async function persist(data: StoreData) {
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(TEMP_FILE, JSON.stringify(data, null, 2), "utf8")
  await fs.rename(TEMP_FILE, DATA_FILE)
}

async function readStoreFile(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8")
    return normalizeStore(JSON.parse(raw) as Partial<StoreData>)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      const seed = seedStore()
      await persist(seed)
      return seed
    }
    throw new Error(
      `Unable to read the store data. Check ${DATA_FILE} and try again.`,
      { cause: error }
    )
  }
}

export async function getStoreData(): Promise<StoreData> {
  return runExclusive(readStoreFile)
}

export async function getProducts(options?: {
  includeInactive?: boolean
}): Promise<Product[]> {
  const includeInactive = options?.includeInactive ?? true
  const { products } = await getStoreData()
  return includeInactive ? products : products.filter((product) => product.active)
}

export async function getProduct(id: string): Promise<Product | undefined> {
  const { products } = await getStoreData()
  return products.find((product) => product.id === id)
}

export async function createProduct(input: ProductInput): Promise<Product> {
  return runExclusive(async () => {
    const store = await readStoreFile()
    const now = new Date().toISOString()
    const product: Product = {
      ...input,
      id: `prod_${randomUUID()}`,
      createdAt: now,
      updatedAt: now,
    }
    store.products.unshift(product)
    await persist(store)
    return product
  })
}

export async function updateProduct(
  id: string,
  input: ProductInput
): Promise<Product | undefined> {
  return runExclusive(async () => {
    const store = await readStoreFile()
    const index = store.products.findIndex((product) => product.id === id)
    if (index === -1) return undefined

    const updated: Product = {
      ...store.products[index],
      ...input,
      updatedAt: new Date().toISOString(),
    }
    store.products[index] = updated
    await persist(store)
    return updated
  })
}

export async function deleteProduct(id: string): Promise<boolean> {
  return runExclusive(async () => {
    const store = await readStoreFile()
    const nextProducts = store.products.filter((product) => product.id !== id)
    if (nextProducts.length === store.products.length) return false
    store.products = nextProducts
    await persist(store)
    return true
  })
}

export async function getOrders(): Promise<Order[]> {
  const { orders } = await getStoreData()
  return [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export async function getOrder(id: string): Promise<Order | undefined> {
  const { orders } = await getStoreData()
  return orders.find((order) => order.id === id)
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order | undefined> {
  return runExclusive(async () => {
    const store = await readStoreFile()
    const order = store.orders.find((entry) => entry.id === id)
    if (!order) return undefined

    order.status = status
    await persist(store)
    return order
  })
}

export async function getUsers(): Promise<UserAccount[]> {
  const { users } = await getStoreData()
  return [...users].sort(
    (a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime()
  )
}

export async function setUserActive(
  id: string,
  active: boolean
): Promise<UserAccount | undefined> {
  return runExclusive(async () => {
    const store = await readStoreFile()
    const user = store.users.find((entry) => entry.id === id)
    if (!user) return undefined

    user.active = active
    await persist(store)
    return user
  })
}

export async function getStoreSettings(): Promise<StoreSettings> {
  const { settings } = await getStoreData()
  return settings
}

export async function getWhatsAppMessages(
  limit = 25
): Promise<WhatsAppMessage[]> {
  const { whatsappMessages } = await getStoreData()
  return whatsappMessages.slice(0, Math.max(0, limit))
}

export async function updateStoreSettings(
  settings: StoreSettings
): Promise<StoreSettings> {
  return runExclusive(async () => {
    const store = await readStoreFile()
    store.settings = settings
    await persist(store)
    return settings
  })
}

function nextOrderId(orders: Order[]) {
  let highest = 1000

  for (const order of orders) {
    const match = /^ord_(\d+)$/.exec(order.id)
    if (match) highest = Math.max(highest, Number(match[1]))
  }

  return `ord_${highest + 1}`
}

export async function createWhatsAppOrder(
  input: WhatsAppOrderInput
): Promise<CreateWhatsAppOrderResult> {
  return runExclusive(async () => {
    const store = await readStoreFile()

    const quantities = new Map<string, number>()
    for (const item of input.items) {
      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.quantity
      )
    }

    if (quantities.size === 0) {
      return { error: "Your cart is empty." }
    }

    const items: OrderItem[] = []
    let subtotal = 0

    for (const [productId, quantity] of quantities) {
      if (!Number.isInteger(quantity) || quantity < 1) {
        return { error: "One of the quantities is invalid." }
      }

      const product = store.products.find((entry) => entry.id === productId)
      if (!product) {
        return { error: "One of the products is no longer available." }
      }
      if (!product.active) {
        return { error: `${product.name} is not available right now.` }
      }
      if (product.stock < quantity) {
        return {
          error:
            product.stock === 0
              ? `${product.name} is out of stock.`
              : `Only ${product.stock} of ${product.name} left in stock.`,
        }
      }

      items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
      })
      subtotal += product.price * quantity
    }

    const now = new Date().toISOString()
    const phone = input.phone
    const email = input.email.toLowerCase()
    const address = input.address.trim()
    const note = input.note.trim()

    let user = store.users.find(
      (entry) =>
        (email && entry.email.toLowerCase() === email) ||
        (phone && entry.phone === phone)
    )

    if (user) {
      if (!user.phone && phone) user.phone = phone
      if (email) user.email = email
      if (input.name) user.name = input.name
    } else {
      user = {
        id: `user_${randomUUID()}`,
        name: input.name,
        email,
        phone,
        joinedAt: now,
        active: true,
      }
      store.users.unshift(user)
    }

    for (const item of items) {
      const product = store.products.find(
        (entry) => entry.id === item.productId
      )
      if (product) {
        product.stock -= item.quantity
        product.updatedAt = now
      }
    }

    const total = Math.round(subtotal * 100) / 100
    const order: Order = {
      id: nextOrderId(store.orders),
      customerId: user.id,
      customerName: input.name,
      customerEmail: email,
      customerPhone: phone,
      items,
      subtotal: total,
      shipping: 0,
      total,
      status: "pending",
      source: "whatsapp",
      note: note || undefined,
      createdAt: now,
      shippingAddress: {
        line1: address || "Delivery details shared on WhatsApp",
        city: input.city.trim() || "Nairobi",
        country: "Kenya",
      },
    }

    store.orders.unshift(order)
    await persist(store)
    return { order }
  })
}

export async function appendWhatsAppMessage(input: {
  direction: WhatsAppMessage["direction"]
  phone: string
  body: string
  messageId?: string
  status?: string
}): Promise<WhatsAppMessage> {
  return runExclusive(async () => {
    const store = await readStoreFile()
    const message: WhatsAppMessage = {
      ...input,
      id: `msg_${randomUUID()}`,
      createdAt: new Date().toISOString(),
    }

    store.whatsappMessages.unshift(message)
    store.whatsappMessages = store.whatsappMessages.slice(0, 200)
    await persist(store)
    return message
  })
}
