import { Inter, New_Rocker, Sedgwick_Ave_Display } from 'next/font/google'
import { cn } from '@/app/lib/utils'
import { CartProvider } from '@/app/lib/cart'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

const newRocker = New_Rocker({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display',
})

const sedgwickAveDisplay = Sedgwick_Ave_Display({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-brand',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={cn(
        'dark',
        inter.variable,
        newRocker.variable,
        sedgwickAveDisplay.variable
      )}
    >
      <body className="min-h-screen bg-black font-sans text-white antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  )
}


