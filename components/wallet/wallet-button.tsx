'use client'

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Wallet, Loader2 } from "lucide-react"
import { useWallet } from "./wallet-provider"

interface WalletButtonProps {
  className?: string
  variant?: "default" | "outline" | "secondary" | "ghost" | "link" | "destructive"
  size?: "default" | "sm" | "lg" | "icon"
}

export function WalletButton({ className, variant = "default", size = "default" }: WalletButtonProps) {
  const { address, isConnected, isConnecting, connect, disconnect } = useWallet()

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 4)}...${addr.slice(-4)}`
  }

  if (isConnected && address) {
    return (
      <div className="flex items-center space-x-2">
        <Badge variant="secondary" className="bg-primary text-primary-foreground border-primary">
          <Wallet className="w-3 h-3 mr-1" />
          Connected: {formatAddress(address)}
        </Badge>
        <Button 
          variant="outline" 
          size={size}
          className="border-primary/20 text-primary hover:bg-primary/10 bg-transparent"
          onClick={disconnect}
        >
          Disconnect
        </Button>
      </div>
    )
  }

  return (
    <Button 
      className={className}
      variant={variant}
      size={size}
      onClick={connect}
      disabled={isConnecting}
    >
      {isConnecting ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Connecting...
        </>
      ) : (
        <>
          <Wallet className="w-4 h-4 mr-2" />
          Connect Wallet
        </>
      )}
    </Button>
  )
}
