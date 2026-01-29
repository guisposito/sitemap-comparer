import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Comparador de Sitemaps WordPress',
  description: 'Compare sitemaps entre dois sites WordPress',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
