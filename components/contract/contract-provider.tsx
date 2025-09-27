'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { ContractService, PoolStats, PolicyData } from '@/lib/contract-service'
import { useWallet } from '@/components/wallet/wallet-provider'

interface ContractContextType {
  contractService: ContractService
  poolStats: PoolStats | null
  userPolicies: PolicyData[]
  isLoading: boolean
  error: string | null
  refreshData: () => Promise<void>
  createPolicy: (params: {
    assetSymbol: string
    strikePrice: string
    coverageAmount: string
    monthlyPremium: string
  }) => Promise<void>
  payPremium: (policyId: string) => Promise<void>
  cancelPolicy: (policyId: string) => Promise<void>
  checkClaim: (policyId: string) => Promise<void>
  addLiquidity: (amount: string) => Promise<void>
  initializePool: () => Promise<void>
  withdrawLiquidity: (shares: string) => Promise<void>
  getLpInfo: () => Promise<{ shares: string; shareValue: string }>
  // Charts/analytics
  monthlySeries: { months: string[]; premiums: number[]; claims: number[]; pool: number[]; util: number[] }
  refreshMonthlySeries: () => Promise<void>
  // Advanced actions
  claimLoyaltyRewards: (policyId: string) => Promise<string>
  submitClaimForVote: (policyId: string) => Promise<string>
  voteOnClaim: (claimId: string, support: boolean) => Promise<boolean>
  finalizeClaimVote: (claimId: string) => Promise<boolean>
  adjustPremium: (policyId: string, newPremium: string) => Promise<void>
  setProtocolFeeBps: (bps: number) => Promise<void>
  setTreasury: (treasury: string) => Promise<void>
  flashClaim: (policyId: string, claimAmount: string) => Promise<boolean>
  processMonthlyRenewals: () => Promise<string>
}

const ContractContext = createContext<ContractContextType | undefined>(undefined)

interface ContractProviderProps {
  children: ReactNode
}

export function ContractProvider({ children }: ContractProviderProps) {
  const { address, kit } = useWallet()
  const [contractService] = useState(() => new ContractService())
  const [poolStats, setPoolStats] = useState<PoolStats | null>(null)
  const [userPolicies, setUserPolicies] = useState<PolicyData[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [monthlySeries, setMonthlySeries] = useState<{ months: string[]; premiums: number[]; claims: number[]; pool: number[]; util: number[] }>(() => contractService.getMonthlySeries())

  // Set wallet kit when available
  useEffect(() => {
    if (kit) {
      contractService.setWalletKit(kit)
    }
  }, [kit, contractService])

  // Fetch data when address changes
  useEffect(() => {
    if (address) {
      refreshData()
      // Pre-compute monthly series for charts
      contractService.computeMonthlySeriesFor(address)
        .then(() => setMonthlySeries(contractService.getMonthlySeries()))
        .catch(() => {})
    }
  }, [address, contractService])

  const refreshData = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Always fetch pool stats
      const stats = await contractService.getPoolStats()
      setPoolStats(stats)

      // Fetch user policies if address is available
      if (address) {
        const policies = await contractService.getUserPolicies(address)
        setUserPolicies(policies)
      }
    } catch (err) {
      console.error('Error refreshing data:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch data')
    } finally {
      setIsLoading(false)
    }
  }

  const createPolicy = async (params: {
    assetSymbol: string
    strikePrice: string
    coverageAmount: string
    monthlyPremium: string
  }) => {
    if (!address) {
      throw new Error('Wallet not connected')
    }

    setIsLoading(true)
    setError(null)

    try {
      await contractService.createPolicy({
        buyer: address,
        ...params
      })
      
      // Refresh data after successful creation
      await refreshData()
      await refreshMonthlySeries()
    } catch (err) {
      console.error('Error creating policy:', err)
      setError(err instanceof Error ? err.message : 'Failed to create policy')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const payPremium = async (policyId: string) => {
    if (!address) {
      throw new Error('Wallet not connected')
    }

    setIsLoading(true)
    setError(null)

    try {
      await contractService.payMonthlyPremium(policyId, address)
      await refreshData()
      await refreshMonthlySeries()
    } catch (err) {
      console.error('Error paying premium:', err)
      setError(err instanceof Error ? err.message : 'Failed to pay premium')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const cancelPolicy = async (policyId: string) => {
    if (!address) {
      throw new Error('Wallet not connected')
    }

    setIsLoading(true)
    setError(null)

    try {
      await contractService.cancelPolicy(policyId, address)
      await refreshData()
      await refreshMonthlySeries()
    } catch (err) {
      console.error('Error canceling policy:', err)
      setError(err instanceof Error ? err.message : 'Failed to cancel policy')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const checkClaim = async (policyId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await contractService.checkAndPayout(policyId)
      if (result) {
        await refreshData()
        await refreshMonthlySeries()
      }
    } catch (err) {
      console.error('Error checking claim:', err)
      setError(err instanceof Error ? err.message : 'Failed to check claim')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const addLiquidity = async (amount: string) => {
    if (!address) {
      throw new Error('Wallet not connected')
    }

    setIsLoading(true)
    setError(null)

    try {
      await contractService.addToPool(address, amount)
      await refreshData()
      await refreshMonthlySeries()
    } catch (err) {
      console.error('Error adding liquidity:', err)
      setError(err instanceof Error ? err.message : 'Failed to add liquidity')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const initializePool = async () => {
    if (!address) {
      throw new Error('Wallet not connected')
    }

    setIsLoading(true)
    setError(null)

    try {
      await contractService.initializePool(address)
      await refreshData()
      await refreshMonthlySeries()
    } catch (err) {
      console.error('Error initializing pool:', err)
      setError(err instanceof Error ? err.message : 'Failed to initialize pool')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const withdrawLiquidity = async (shares: string) => {
    if (!address) throw new Error('Wallet not connected')
    setIsLoading(true)
    setError(null)
    try {
      await contractService.withdrawFromPool(address, shares)
      await refreshData()
      await refreshMonthlySeries()
    } catch (err) {
      console.error('Error withdrawing liquidity:', err)
      setError(err instanceof Error ? err.message : 'Failed to withdraw liquidity')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const getLpInfo = async (): Promise<{ shares: string; shareValue: string }> => {
    return contractService.getLpInfo(address || '')
  }

  const refreshMonthlySeries = async () => {
    if (!address) return
    await contractService.computeMonthlySeriesFor(address)
    setMonthlySeries(contractService.getMonthlySeries())
  }

  const value: ContractContextType = {
    contractService,
    poolStats,
    userPolicies,
    isLoading,
    error,
    refreshData,
    createPolicy,
    payPremium,
    cancelPolicy,
    checkClaim,
    addLiquidity,
    initializePool,
    withdrawLiquidity,
    getLpInfo,
    // Charts
    monthlySeries,
    refreshMonthlySeries,
    // Advanced actions
    claimLoyaltyRewards: async (policyId: string) => {
      if (!address) throw new Error('Wallet not connected')
      return contractService.claimLoyaltyRewards(policyId, address)
    },
    submitClaimForVote: async (policyId: string) => {
      if (!address) throw new Error('Wallet not connected')
      return contractService.submitClaimForVote(policyId, address)
    },
    voteOnClaim: async (claimId: string, support: boolean) => {
      if (!address) throw new Error('Wallet not connected')
      return contractService.voteOnClaim(claimId, address, support)
    },
    finalizeClaimVote: async (claimId: string) => {
      return contractService.finalizeClaimVote(claimId)
    },
    adjustPremium: async (policyId: string, newPremium: string) => {
      if (!address) throw new Error('Wallet not connected')
      return contractService.adjustPremium(policyId, newPremium, address)
    },
    setProtocolFeeBps: async (bps: number) => {
      if (!address) throw new Error('Wallet not connected')
      return contractService.setProtocolFeeBps(address, bps)
    },
    setTreasury: async (treasury: string) => {
      if (!address) throw new Error('Wallet not connected')
      return contractService.setTreasury(address, treasury)
    },
    flashClaim: async (policyId: string, claimAmount: string) => {
      if (!address) throw new Error('Wallet not connected')
      return contractService.flashClaim(policyId, address, claimAmount)
    },
    processMonthlyRenewals: async () => {
      return contractService.processMonthlyRenewals()
    },
  }

  return (
    <ContractContext.Provider value={value}>
      {children}
    </ContractContext.Provider>
  )
}

export function useContract() {
  const context = useContext(ContractContext)
  if (context === undefined) {
    throw new Error('useContract must be used within a ContractProvider')
  }
  return context
}
