export const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
}

export type OrderSource = "store" | "whatsapp"

export interface Product {
  id: string
  name: string
  category: string
  description: string
  price: number
  image: string
  stock: number
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface OrderItem {
  productId: string
  name: string
  price: number
  quantity: number
}

export interface ShippingAddress {
  line1: string
  city: string
  country: string
  postalCode?: string
}

export interface PickupMtaaniDelivery {
  method: "agent" | "doorstep"
  destinationId: string
  destinationName: string
  fee?: number
}

export interface Order {
  id: string
  customerId: string
  customerName: string
  customerEmail: string
  customerPhone?: string
  items: OrderItem[]
  subtotal: number
  shipping: number
  total: number
  status: OrderStatus
  source?: OrderSource
  note?: string
  createdAt: string
  shippingAddress: ShippingAddress
  pickupMtaani?: PickupMtaaniDelivery
}

export interface UserAccount {
  id: string
  name: string
  email: string
  phone?: string
  joinedAt: string
  active: boolean
}

export interface WhatsAppCloudSettings {
  enabled: boolean
  accessToken: string
  appSecret: string
  phoneNumberId: string
  apiVersion: string
  webhookVerifyToken: string
  notifyOnOrderCreated: boolean
  notifyOnStatusChange: boolean
}

export interface WhatsAppSettings {
  enabled: boolean
  number: string
  displayName: string
  defaultMessage: string
  cloud: WhatsAppCloudSettings
}

export interface StoreSettings {
  whatsapp: WhatsAppSettings
}

export interface WhatsAppMessage {
  id: string
  direction: "in" | "out"
  phone: string
  body: string
  createdAt: string
  messageId?: string
  status?: string
}

export interface StoreData {
  products: Product[]
  orders: Order[]
  users: UserAccount[]
  settings: StoreSettings
  whatsappMessages: WhatsAppMessage[]
}

export interface ActionState {
  error?: string
  success?: string
}

export interface CheckoutState {
  error?: string
  orderId?: string
  whatsappUrl?: string
}

export const DEFAULT_WHATSAPP_SETTINGS: WhatsAppSettings = {
  enabled: true,
  number: "",
  displayName: "Sixth Sense",
  defaultMessage: "Hi Sixth Sense, I'd like to ask about your products.",
  cloud: {
    enabled: false,
    accessToken: "",
    appSecret: "",
    phoneNumberId: "",
    apiVersion: "v23.0",
    webhookVerifyToken: "",
    notifyOnOrderCreated: false,
    notifyOnStatusChange: false,
  },
}

export const DEFAULT_SETTINGS: StoreSettings = {
  whatsapp: DEFAULT_WHATSAPP_SETTINGS,
}
