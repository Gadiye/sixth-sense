import type { Metadata } from "next"
import { requireAdmin } from "@/app/lib/auth"
import { AdminSidebar } from "@/app/admin/components/admin-sidebar"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin | Sixth Sense",
  robots: {
    index: false,
    follow: false,
  },
}

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireAdmin()

  return (
    <div className="min-h-screen bg-black text-white">
      <AdminSidebar email={session.email} />
      <main className="min-h-screen pt-14 md:pl-64 md:pt-0">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  )
}
