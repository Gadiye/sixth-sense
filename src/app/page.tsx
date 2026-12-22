import Link from 'next/link'
import { Button } from '@/app/components/ui/button'
import { WhatsAppFloat } from '@/app/components/whatsapp-float'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center space-y-8 p-4">
      <div className="text-center space-y-4">
        <h1 className="neon-text text-7xl sm:text-9xl mb-2 leading-[0.9]">SIXTH</h1>
        <h1 className="neon-text text-7xl sm:text-9xl leading-[0.9]">SENSE</h1>
        <p className="font-display mt-4 text-3xl tracking-[0.45em] text-zinc-200 sm:text-4xl">STREETWEAR</p>
        <p className="font-display text-lg tracking-[0.35em] text-zinc-500">ESTD 2023</p>
      </div>
      <div className="flex gap-4">
        <Button asChild variant="outline" className="font-display text-xl uppercase tracking-[0.2em]">
          <Link href="/products">Shop Now</Link>
        </Button>
      </div>
      <WhatsAppFloat />
    </main>
  )
}


