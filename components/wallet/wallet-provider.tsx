'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Web3ReactProvider, useWeb3React } from '@web3-react/core'
import { InjectedConnector } from '@web3-react/injected-connector'
import { ethers } from 'ethers'
import { EvmPriceServiceConnection } from '@pythnetwork/pyth-evm-js'

const injected = new InjectedConnector({
  supportedChainIds: [30, 31], // RSK Mainnet (30) and Testnet (31)
})

interface WalletContextType {
  account: string | null
  isConnected: boolean
  isConnecting: boolean
  library: ethers.providers.Web3Provider | null
  pythConnection: EvmPriceServiceConnection | null
  connect: () => Promise<void>
  disconnect: () => void
  getLatestPrice: (priceId: string) => Promise<number>
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

interface WalletProviderProps {
  children: ReactNode
}

export function WalletProvider({ children }: WalletProviderProps) {
  const { account, library, activate, deactivate } = useWeb3React()
  const [pythConnection, setPythConnection] = useState<EvmPriceServiceConnection | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)

  useEffect(() => {
    // Initialize the wallet kit
    const walletKit = new StellarWalletsKit({
      network: WalletNetwork.TESTNET,
      selectedWalletId: FREIGHTER_ID, // Default to Freighter
      modules: allowAllModules(),
    })

    setKit(walletKit)

    // Check if wallet was previously connected
    const savedAddress = localStorage.getItem('stellar-wallet-address')
    const savedWalletId = localStorage.getItem('stellar-wallet-id')
    
    if (savedAddress && savedWalletId) {
      setAddress(savedAddress)
      setIsConnected(true)
      walletKit.setWallet(savedWalletId)
    }
  }, [])

  const connect = async () => {
    if (!kit) return

    setIsConnecting(true)
    try {
      // Get the address from the wallet
      const { address: walletAddress } = await kit.getAddress()
      
      setAddress(walletAddress)
      setIsConnected(true)
      
      // Save to localStorage for persistence
      localStorage.setItem('stellar-wallet-address', walletAddress)
      localStorage.setItem('stellar-wallet-id', FREIGHTER_ID)
      
    } catch (error) {
      console.error('Failed to connect wallet:', error)
      // Try with xBull if Freighter fails
      try {
        await kit.setWallet(XBULL_ID)
        const { address: walletAddress } = await kit.getAddress()
        
        setAddress(walletAddress)
        setIsConnected(true)
        
        localStorage.setItem('stellar-wallet-address', walletAddress)
        localStorage.setItem('stellar-wallet-id', XBULL_ID)
      } catch (xbullError) {
        console.error('Failed to connect with xBull:', xbullError)
      }
    } finally {
      setIsConnecting(false)
    }
  }

  const disconnect = () => {
    setAddress(null)
    setIsConnected(false)
    
    // Clear localStorage
    localStorage.removeItem('stellar-wallet-address')
    localStorage.removeItem('stellar-wallet-id')
  }

  const signTransaction = async (xdr: string): Promise<string | null> => {
    if (!kit || !address) return null

    try {
      const { signedTxXdr } = await kit.signTransaction(xdr, {
        address,
        networkPassphrase: WalletNetwork.TESTNET
      })
      
      return signedTxXdr
    } catch (error) {
      console.error('Failed to sign transaction:', error)
      return null
    }
  }

  const value: WalletContextType = {
    kit,
    address,
    isConnected,
    isConnecting,
    connect,
    disconnect,
    signTransaction
  }

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}
