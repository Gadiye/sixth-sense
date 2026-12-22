import Link from "next/link"
import { InstagramIcon } from "@/app/components/icons"
import { Button } from "@/app/components/ui/button"
import { CartLink } from "@/app/components/cart-link"
import { WhatsAppFloat } from "@/app/components/whatsapp-float"

export function SiteHeader() {
  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="site-container flex h-16 items-center gap-3 sm:gap-4">
          <Link
            href="/"
            className="neon-text shrink-0 whitespace-nowrap text-xl leading-none sm:text-2xl lg:text-3xl"
          >
            SIXTH SENSE
          </Link>
          <nav className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <div className="hidden min-w-0 items-center gap-4 md:flex lg:gap-6">
              <Link href="/products" className="font-display whitespace-nowrap text-base uppercase tracking-[0.18em] text-zinc-300 transition-colors hover:text-white lg:text-lg">
                Products
              </Link>
              <Link href="/about" className="font-display whitespace-nowrap text-base uppercase tracking-[0.18em] text-zinc-300 transition-colors hover:text-white lg:text-lg">
                About
              </Link>
              <Link href="/contact" className="font-display whitespace-nowrap text-base uppercase tracking-[0.18em] text-zinc-300 transition-colors hover:text-white lg:text-lg">
                Contact
              </Link>
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
              <Button variant="ghost" size="icon" asChild>
                <Link href="https://www.instagram.com/sixth_sense254/" target="_blank" rel="noopener noreferrer">
                  <InstagramIcon className="h-5 w-5" />
                  <span className="sr-only">Instagram</span>
                </Link>
              </Button>
              <CartLink />
            </div>
          </nav>
        </div>
        <nav className="border-t border-white/10 md:hidden">
          <div className="site-container flex flex-wrap items-center justify-center gap-x-4 gap-y-1 py-2 sm:gap-x-6">
            <Link href="/products" className="font-display whitespace-nowrap text-sm uppercase tracking-[0.15em] text-zinc-300 sm:text-base">
              Products
            </Link>
            <Link href="/about" className="font-display whitespace-nowrap text-sm uppercase tracking-[0.15em] text-zinc-300 sm:text-base">
              About
            </Link>
            <Link href="/contact" className="font-display whitespace-nowrap text-sm uppercase tracking-[0.15em] text-zinc-300 sm:text-base">
              Contact
            </Link>
          </div>
        </nav>
      </header>
      <WhatsAppFloat />
    </>
  )
}


