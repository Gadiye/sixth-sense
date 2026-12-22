"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import {
  createAdminSession,
  destroyAdminSession,
  getAdminCredentials,
  requireAdmin,
  verifyAdminCredentials,
} from "@/app/lib/auth"
import {
  appendWhatsAppMessage,
  createProduct,
  deleteProduct,
  getStoreSettings,
  setUserActive,
  updateOrderStatus,
  updateProduct,
  updateStoreSettings,
  type ProductInput,
} from "@/app/lib/store"
import { sendWhatsAppText } from "@/app/lib/whatsapp-server"
import { normalizeWhatsAppNumber } from "@/app/lib/whatsapp"
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  type ActionState,
} from "@/app/lib/types"

export async function loginAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!getAdminCredentials()) {
    return {
      error:
        "Admin login is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in the environment.",
    }
  }

  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")

  if (!email || !password) {
    return { error: "Enter your email and password." }
  }

  if (!verifyAdminCredentials(email, password)) {
    return { error: "Those credentials are not valid." }
  }

  await createAdminSession(email)
  redirect("/admin")
}

export async function logoutAction() {
  await destroyAdminSession()
  redirect("/admin/login")
}

function parseProductForm(formData: FormData): ProductInput | string {
  const name = String(formData.get("name") ?? "").trim()
  const category = String(formData.get("category") ?? "").trim()
  const description = String(formData.get("description") ?? "").trim()
  const image = String(formData.get("image") ?? "").trim()
  const priceRaw = String(formData.get("price") ?? "").trim()
  const stockRaw = String(formData.get("stock") ?? "").trim()
  const price = Number(priceRaw)
  const stock = Number(stockRaw)

  if (name.length < 2) {
    return "Product name must be at least 2 characters."
  }
  if (!priceRaw) {
    return "Enter a price for the product."
  }
  if (!Number.isFinite(price) || price < 0) {
    return "Price must be a valid number of 0 or more."
  }
  if (!stockRaw) {
    return "Enter the available stock."
  }
  if (!Number.isInteger(stock) || stock < 0) {
    return "Stock must be a whole number of 0 or more."
  }
  if (image && !image.startsWith("/") && !/^https?:\/\//i.test(image)) {
    return "Image must be a local path starting with / or a full http(s) URL."
  }
  if (description.length > 600) {
    return "Description must be 600 characters or fewer."
  }

  return {
    name,
    category: category || "Uncategorized",
    description,
    price: Math.round(price * 100) / 100,
    image: image || "/placeholder.svg",
    stock,
    active: formData.get("active") === "on",
  }
}

export async function createProductAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin()

  const input = parseProductForm(formData)
  if (typeof input === "string") {
    return { error: input }
  }

  await createProduct(input)
  revalidatePath("/products")
  revalidatePath("/admin/products")
  revalidatePath("/admin")
  redirect("/admin/products?created=1")
}

export async function updateProductAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin()

  const id = String(formData.get("id") ?? "")
  if (!id) return { error: "Missing product id." }

  const input = parseProductForm(formData)
  if (typeof input === "string") {
    return { error: input }
  }

  const updated = await updateProduct(id, input)
  if (!updated) return { error: "That product no longer exists." }

  revalidatePath("/products")
  revalidatePath("/admin/products")
  revalidatePath(`/admin/products/${id}`)
  revalidatePath("/admin")
  redirect("/admin/products?updated=1")
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin()

  const id = String(formData.get("id") ?? "")
  if (!id) return

  await deleteProduct(id)
  revalidatePath("/products")
  revalidatePath("/admin/products")
  revalidatePath("/admin")
  redirect("/admin/products?deleted=1")
}

export async function saveWhatsAppSettingsAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin()

  const current = await getStoreSettings()
  const existing = current.whatsapp

  const enabled = formData.get("enabled") === "on"
  const number = normalizeWhatsAppNumber(String(formData.get("number") ?? ""))
  const displayName = String(formData.get("displayName") ?? "").trim()
  const defaultMessage = String(formData.get("defaultMessage") ?? "").trim()

  if (number && (number.length < 8 || number.length > 15)) {
    return {
      error:
        "Enter the WhatsApp number in international format with the country code, for example 254712345678.",
    }
  }
  if (enabled && !number) {
    return { error: "Add a WhatsApp number before enabling click-to-chat." }
  }
  if (displayName.length < 2) {
    return { error: "Enter the name customers should see in the chat." }
  }
  if (defaultMessage.length > 500) {
    return { error: "The default message must be 500 characters or fewer." }
  }

  const cloudEnabled = formData.get("cloudEnabled") === "on"
  const accessTokenInput = String(formData.get("accessToken") ?? "").trim()
  const appSecretInput = String(formData.get("appSecret") ?? "").trim()
  const verifyTokenInput = String(formData.get("webhookVerifyToken") ?? "").trim()
  const phoneNumberId = String(formData.get("phoneNumberId") ?? "").trim()
  const apiVersion =
    String(formData.get("apiVersion") ?? "").trim() ||
    existing.cloud.apiVersion ||
    "v23.0"

  // Keep stored secrets when the field is left blank so they never have to be
  // sent to the browser or re-entered on every save.
  const accessToken = accessTokenInput || existing.cloud.accessToken
  const appSecret = appSecretInput || existing.cloud.appSecret
  const webhookVerifyToken =
    verifyTokenInput || existing.cloud.webhookVerifyToken

  if (!/^v\d+\.\d+$/.test(apiVersion)) {
    return {
      error: "API version should look like v23.0.",
    }
  }
  if (cloudEnabled && (!accessToken || !phoneNumberId)) {
    return {
      error:
        "To enable the Cloud API, add an access token and phone number ID first.",
    }
  }

  await updateStoreSettings({
    whatsapp: {
      enabled,
      number,
      displayName,
      defaultMessage:
        defaultMessage ||
        "Hi Sixth Sense, I'd like to ask about your products.",
      cloud: {
        enabled: cloudEnabled,
        accessToken,
        appSecret,
        phoneNumberId,
        apiVersion,
        webhookVerifyToken,
        notifyOnOrderCreated:
          formData.get("notifyOnOrderCreated") === "on",
        notifyOnStatusChange:
          formData.get("notifyOnStatusChange") === "on",
      },
    },
  })

  revalidatePath("/", "layout")

  return { success: "WhatsApp settings saved." }
}

export async function sendTestWhatsAppMessageAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin()

  const { whatsapp } = await getStoreSettings()
  if (!whatsapp.cloud.enabled) {
    return {
      error: "Enable the WhatsApp Cloud API before sending a test message.",
    }
  }

  const to = normalizeWhatsAppNumber(String(formData.get("to") ?? ""))
  const message =
    String(formData.get("message") ?? "").trim() ||
    `Test message from ${whatsapp.displayName || "Sixth Sense"}.`

  if (to.length < 8 || to.length > 15) {
    return {
      error:
        "Enter a valid recipient number with the country code, for example 254712345678.",
    }
  }

  const result = await sendWhatsAppText(whatsapp.cloud, to, message)
  if (!result.ok) {
    return { error: result.error }
  }

  await appendWhatsAppMessage({
    direction: "out",
    phone: to,
    body: message,
    messageId: result.messageId,
    status: "sent",
  })

  revalidatePath("/admin/settings")

  return { success: `Test message sent to ${to}.` }
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdmin()

  const id = String(formData.get("id") ?? "")
  const status = String(formData.get("status") ?? "")

  if (!id || !ORDER_STATUSES.includes(status as (typeof ORDER_STATUSES)[number])) {
    return
  }

  const nextStatus = status as (typeof ORDER_STATUSES)[number]
  const updated = await updateOrderStatus(id, nextStatus)

  if (updated?.customerPhone) {
    try {
      const { whatsapp } = await getStoreSettings()
      if (
        whatsapp.cloud.enabled &&
        whatsapp.cloud.notifyOnStatusChange &&
        whatsapp.cloud.accessToken &&
        whatsapp.cloud.phoneNumberId
      ) {
        const orderRef = updated.id.replace("ord_", "#")
        const body = `Hi ${updated.customerName}, your Sixth Sense order ${orderRef} is now ${ORDER_STATUS_LABELS[
          nextStatus
        ].toLowerCase()}. Reply here if you have any questions.`

        const sent = await sendWhatsAppText(
          whatsapp.cloud,
          updated.customerPhone,
          body
        )

        if (sent.ok) {
          await appendWhatsAppMessage({
            direction: "out",
            phone: updated.customerPhone,
            body,
            messageId: sent.messageId,
            status: "sent",
          })
        } else {
          console.error("WhatsApp status notification failed:", sent.error)
        }
      }
    } catch (error) {
      // A notification failure must never block the status update.
      console.error("WhatsApp status notification failed:", error)
    }
  }

  revalidatePath("/admin/orders")
  revalidatePath(`/admin/orders/${id}`)
  revalidatePath("/admin")
}

export async function setUserActiveAction(formData: FormData) {
  await requireAdmin()

  const id = String(formData.get("id") ?? "")
  const active = formData.get("active") === "true"
  if (!id) return

  await setUserActive(id, active)
  revalidatePath("/admin/users")
  revalidatePath("/admin")
}
