"use client"

import Link from "next/link"
import { ShoppingCart } from "lucide-react"
import { Button } from "@/app/components/ui/button"
import { useCart } from "@/app/lib/cart"

export function CartLink() {
  const { itemCount } = useCart()

  return (
    <Button variant="ghost" size="icon" asChild>
      <Link href="/cart" className="relative">
        <ShoppingCart className="h-5 w-5" />
        {itemCount > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-semibold leading-none text-black">
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        ) : null}
        <span className="sr-only">Cart</span>
      </Link>
    </Button>
  )
}
