import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

const COOKIE_NAME = "sixthsense_admin_session"
const SESSION_TTL_MS = 1000 * 60 * 60 * 8

const DEV_EMAIL = "admin@sixthsense.com"
const DEV_PASSWORD = "admin123"

interface AdminSession {
  email: string
  exp: number
}

export function getAdminCredentials() {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD

  if (email && password) {
    return { email, password, isDemo: false }
  }

  if (process.env.NODE_ENV !== "production") {
    return { email: DEV_EMAIL, password: DEV_PASSWORD, isDemo: true }
  }

  return null
}

function sessionSecret(): string | null {
  if (process.env.ADMIN_SESSION_SECRET) return process.env.ADMIN_SESSION_SECRET
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD
  if (process.env.NODE_ENV !== "production") {
    return "sixth-sense-development-secret"
  }
  return null
}

function safeEqual(a: string, b: string) {
  const first = Buffer.from(a)
  const second = Buffer.from(b)
  if (first.length !== second.length) return false
  return timingSafeEqual(first, second)
}

function sign(value: string) {
  const secret = sessionSecret()
  if (!secret) return null
  return createHmac("sha256", secret).update(value).digest("base64url")
}

function encodeSession(session: AdminSession) {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url")
  const signature = sign(payload)
  if (!signature) return null
  return `${payload}.${signature}`
}

function decodeSession(token: string): AdminSession | null {
  const [payload, signature] = token.split(".")
  if (!payload || !signature) return null

  const expectedSignature = sign(payload)
  if (!expectedSignature) return null
  if (!safeEqual(signature, expectedSignature)) return null

  try {
    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as AdminSession

    if (!session.email || !session.exp) return null
    if (session.exp < Date.now()) return null
    return session
  } catch {
    return null
  }
}

export function verifyAdminCredentials(email: string, password: string) {
  const credentials = getAdminCredentials()
  if (!credentials) return false

  return (
    safeEqual(email.trim().toLowerCase(), credentials.email.toLowerCase()) &&
    safeEqual(password, credentials.password)
  )
}

export async function createAdminSession(email: string) {
  const session: AdminSession = {
    email,
    exp: Date.now() + SESSION_TTL_MS,
  }
  const token = encodeSession(session)
  if (!token) {
    throw new Error(
      "Admin sessions are not configured. Set ADMIN_SESSION_SECRET or ADMIN_PASSWORD."
    )
  }

  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  })
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE_NAME)?.value
  if (!token) return null
  return decodeSession(token)
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")
  return session
}

export async function destroyAdminSession() {
  const cookieStore = await cookies()
  cookieStore.delete(COOKIE_NAME)
}
