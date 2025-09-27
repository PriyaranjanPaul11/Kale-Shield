import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Analytics } from '@vercel/analytics/next'
import { WalletProvider } from '@/components/wallet/wallet-provider'
import { ContractProvider } from '@/components/contract/contract-provider'
import { SystemInitializer } from '@/components/system-initializer'
import './globals.css'

export const metadata: Metadata = {
  title: 'v0 App',
  description: 'Created with v0',
  generator: 'v0.app',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <SystemInitializer />
        <WalletProvider>
          <ContractProvider>
            {children}
          </ContractProvider>
        </WalletProvider>
        <Analytics />
      </body>
    </html>
  )
}
