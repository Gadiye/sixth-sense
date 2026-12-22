import Link from 'next/link'
import { Button } from '@/app/components/ui/button'
import { WhatsAppFloat } from '@/app/components/whatsapp-float'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center space-y-8 p-4">
      <div className="text-center space-y-4">
        <h1 className="neon-text text-[clamp(3.25rem,20vw,9rem)] mb-2 leading-[0.9]">SIXTH</h1>
        <h1 className="neon-text text-[clamp(3.25rem,20vw,9rem)] leading-[0.9]">SENSE</h1>
        <p className="font-display mt-4 text-[clamp(1.25rem,5vw,2.25rem)] tracking-[0.3em] text-zinc-200 sm:tracking-[0.45em]">STREETWEAR</p>
        <p className="font-display text-sm tracking-[0.25em] text-zinc-500 sm:text-lg sm:tracking-[0.35em]">ESTD 2023</p>
      </div>
      <div className="flex gap-4">
        <Button asChild variant="outline" className="font-display text-base uppercase tracking-[0.2em] sm:text-xl">
          <Link href="/products">Shop Now</Link>
        </Button>
      </div>
      <WhatsAppFloat />
    </main>
  )
}


