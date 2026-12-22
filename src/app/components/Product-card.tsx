"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Check, Plus } from "lucide-react"
import { formatPrice } from "@/app/lib/utils"
import { buildWhatsAppUrl } from "@/app/lib/whatsapp"
import { useCart } from "@/app/lib/cart"
import type { Product } from "@/app/lib/types"
import { Button } from "@/app/components/ui/button"
import { WhatsAppIcon } from "@/app/components/icons"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card"

interface ProductCardProps {
  product: Product
  whatsappNumber?: string
}

export function ProductCard({ product, whatsappNumber }: ProductCardProps) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const soldOut = product.stock <= 0

  useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 1800)
    return () => window.clearTimeout(timer)
  }, [added])

  const whatsappUrl = whatsappNumber
    ? buildWhatsAppUrl(
        whatsappNumber,
        `Hi Sixth Sense, I'd like to order the ${product.name} (${formatPrice(
          product.price
        )}). Is it available?`
      )
    : null

  return (
    <Card className="flex h-full w-full min-w-0 flex-col overflow-hidden rounded-lg">
      <CardHeader className="p-0">
        <div className="relative aspect-square w-full overflow-hidden bg-black">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1536px) 300px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
          {soldOut ? (
            <span className="absolute left-3 top-3 rounded-full bg-black/80 px-2.5 py-1 text-xs font-medium text-white ring-1 ring-white/20">
              Sold out
            </span>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-2 p-3 sm:p-4">
        <p className="font-display text-[11px] uppercase tracking-[0.25em] text-muted-foreground sm:text-xs">
          {product.category}
        </p>
        <CardTitle className="font-display break-words text-xl uppercase tracking-wide sm:text-2xl">
          {product.name}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {formatPrice(product.price)}
        </p>
      </CardContent>
      <CardFooter className="mt-auto flex flex-col gap-2 p-3 pt-0 sm:p-4 sm:pt-0">
        <Button
          className="font-display min-h-11 w-full whitespace-normal px-3 text-xs uppercase tracking-[0.08em] sm:text-sm lg:text-base lg:tracking-[0.12em]"
          disabled={soldOut}
          onClick={() => {
            addItem(product)
            setAdded(true)
          }}
        >
          {soldOut ? (
            "Sold out"
          ) : added ? (
            <>
              <Check className="h-4 w-4" />
              Added to cart
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Add to Cart
            </>
          )}
        </Button>

        {whatsappUrl ? (
          <Button asChild variant="outline" className="font-display min-h-11 w-full whitespace-normal px-3 text-xs uppercase tracking-[0.08em] sm:text-sm lg:text-base lg:tracking-[0.12em]">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="h-4 w-4" />
              {soldOut ? "Ask about restock" : "Order on WhatsApp"}
            </a>
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  )
}
