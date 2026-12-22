import Link from "next/link"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { ArrowLeft, ShieldCheck } from "lucide-react"
import { getAdminCredentials, getAdminSession } from "@/app/lib/auth"
import { LoginForm } from "@/app/admin/login/login-form"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin login | Sixth Sense",
  robots: {
    index: false,
    follow: false,
  },
}

export default async function AdminLoginPage() {
  const session = await getAdminSession()
  if (session) redirect("/admin")

  const credentials = getAdminCredentials()
  const demo = credentials?.isDemo ? credentials : undefined

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-4 py-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs text-zinc-500 transition-colors hover:text-zinc-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to store
        </Link>

        <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-6 shadow-2xl backdrop-blur sm:p-8">
          <div className="mb-8 space-y-3 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.35em] text-zinc-500">
                Sixth Sense
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
                Admin access
              </h1>
            </div>
            <p className="text-sm text-zinc-400">
              Sign in to manage products, orders, and customers.
            </p>
          </div>

          <LoginForm
            demoEmail={demo?.email}
            demoPassword={demo?.password}
          />
        </div>

        <p className="mt-6 text-center text-xs text-zinc-600">
          Authorized staff only. Sessions expire after 8 hours.
        </p>
      </div>
    </main>
  )
}
