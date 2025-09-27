'use client'

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { WalletButton } from "@/components/wallet/wallet-button"
import { useContract } from "@/components/contract/contract-provider"
import { useWallet } from "@/components/wallet/wallet-provider"
import { PaymentHistory } from "@/components/dashboard/payment-history"
import { EventsMonitor } from "@/components/dashboard/events-monitor"
import { PolicyAnalytics } from "@/components/dashboard/policy-analytics"
import { Shield, Wallet, Plus, TrendingUp, DollarSign, Activity, CheckCircle, Clock, Loader2, AlertCircle, BarChart3, History, Gavel, Zap, Settings, Percent, Landmark } from "lucide-react"
import Link from "next/link"

export default function Dashboard() {
  const { poolStats, userPolicies, isLoading, error, createPolicy, payPremium, cancelPolicy, checkClaim, addLiquidity, initializePool, withdrawLiquidity, getLpInfo,
    // advanced
    claimLoyaltyRewards, submitClaimForVote, voteOnClaim, finalizeClaimVote, adjustPremium, setProtocolFeeBps, setTreasury, flashClaim, processMonthlyRenewals,
  } = useContract()
  const { isConnected } = useWallet()
  
  // Form states
  const [policyForm, setPolicyForm] = useState({
    assetSymbol: '',
    strikePrice: '',
    coverageAmount: '',
    monthlyPremium: ''
  })
  
  const [liquidityAmount, setLiquidityAmount] = useState('')
  const [withdrawShares, setWithdrawShares] = useState('')
  const [lpShares, setLpShares] = useState('0')
  const [lpShareValue, setLpShareValue] = useState('0')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Local mutable state for admin/claims inputs (no re-render needed)
  const [stateRef] = useState<{
    claimIdVote?: string
    support?: boolean
    flashPolicy?: string
    flashAmount?: string
    adjustPolicy?: string
    newPremium?: string
    bps?: string
    treasury?: string
  }>({ support: true })
  
  // Payment history modal state
  const [paymentHistoryModal, setPaymentHistoryModal] = useState({
    isOpen: false,
    policyId: ''
  })

  // Refresh LP info when connected or when pool stats change
  useEffect(() => {
    const run = async () => {
      if (!isConnected) return
      try {
        const info = await getLpInfo()
        setLpShares(info.shares)
        setLpShareValue(info.shareValue)
      } catch (e) {
        // ignore transient errors
      }
    }
    run()
  }, [isConnected, poolStats, getLpInfo])

  const handleCreatePolicy = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isConnected) return

    setIsSubmitting(true)
    try {
      await createPolicy(policyForm)
      setPolicyForm({
        assetSymbol: '',
        strikePrice: '',
        coverageAmount: '',
        monthlyPremium: ''
      })
    } catch (error) {
      console.error('Failed to create policy:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAddLiquidity = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isConnected || !liquidityAmount) return

    setIsSubmitting(true)
    try {
      await addLiquidity(liquidityAmount)
      setLiquidityAmount('')
    } catch (error) {
      console.error('Failed to add liquidity:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePayPremium = async (policyId: string) => {
    setIsSubmitting(true)
    try {
      await payPremium(policyId)
    } catch (error) {
      console.error('Failed to pay premium:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancelPolicy = async (policyId: string) => {
    setIsSubmitting(true)
    try {
      await cancelPolicy(policyId)
    } catch (error) {
      console.error('Failed to cancel policy:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCheckClaim = async (policyId: string) => {
    setIsSubmitting(true)
    try {
      await checkClaim(policyId)
    } catch (error) {
      console.error('Failed to check claim:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active':
        return (
          <Badge className="bg-primary text-primary-foreground border-primary">
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        )
      case 'Expiring Soon':
        return (
          <Badge variant="secondary" className="bg-orange-500 text-white border-orange-500">
            <Clock className="w-3 h-3 mr-1" />
            Expiring Soon
          </Badge>
        )
      case 'Expired':
        return (
          <Badge variant="secondary" className="bg-red-500 text-white border-red-500">
            <AlertCircle className="w-3 h-3 mr-1" />
            Expired
          </Badge>
        )
      case 'Canceled':
        return (
          <Badge variant="secondary" className="bg-gray-500 text-white border-gray-500">
            Canceled
          </Badge>
        )
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-primary">KALE Shield</span>
          </Link>
          <WalletButton />
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-card border-border/40">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Coverage</CardTitle>
                <Shield className="w-4 h-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-primary">
                {poolStats ? `$${poolStats.totalCoverage}` : (
                  <Loader2 className="w-6 h-6 animate-spin" />
                )}
              </div>
            </CardHeader>
          </Card>
          <Card className="bg-card border-border/40">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Policies</CardTitle>
                <Activity className="w-4 h-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-primary">
                {userPolicies ? (
                  userPolicies.filter(p => p.status === 'Active').length
                ) : (
                  <Loader2 className="w-6 h-6 animate-spin" />
                )}
              </div>
            </CardHeader>
          </Card>
          <Card className="bg-card border-border/40">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pool Balance</CardTitle>
                <DollarSign className="w-4 h-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-primary">
                {poolStats ? (
                  `${poolStats.poolBalance} KALE`
                ) : (
                  <Loader2 className="w-6 h-6 animate-spin" />
                )}
              </div>
            </CardHeader>
          </Card>
          <Card className="bg-card border-border/40">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Claims Paid</CardTitle>
                <TrendingUp className="w-4 h-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-primary">
                {poolStats ? `$${poolStats.claimsPaid}` : (
                  <Loader2 className="w-6 h-6 animate-spin" />
                )}
              </div>
            </CardHeader>
          </Card>
        </div>

        {/* Error Display */}
        {error && (
          <Card className="bg-red-50 border-red-200 mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2 text-red-600">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Connection Warning */}
        {!isConnected && (
          <Card className="bg-yellow-50 border-yellow-200 mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2 text-yellow-600">
                <AlertCircle className="w-4 h-4" />
                <span>Please connect your wallet to view and manage your policies.</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Pool Initialization */}
        {isConnected && poolStats?.poolBalance === '0' && (
          <Card className="bg-blue-50 border-blue-200 mb-6">
            <CardHeader>
              <CardTitle className="text-blue-800">Pool Initialization Required</CardTitle>
              <CardDescription className="text-blue-600">
                The insurance pool needs to be initialized before creating policies. This is typically done by the contract admin.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={async () => {
                  try {
                    await initializePool()
                  } catch (err) {
                    console.error('Failed to initialize pool:', err)
                  }
                }}
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Shield className="w-4 h-4 mr-2" />
                )}
                Initialize Pool
              </Button>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="policies" className="space-y-6">
          <TabsList className="bg-card border border-border/40">
            <TabsTrigger
              value="policies"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              My Policies
            </TabsTrigger>
            <TabsTrigger
              value="buy"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              Buy Insurance
            </TabsTrigger>
            <TabsTrigger
              value="pool"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              Pool Stats
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger
              value="claims"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Gavel className="w-4 h-4 mr-2" />
              Claims
            </TabsTrigger>
            <TabsTrigger
              value="admin"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Settings className="w-4 h-4 mr-2" />
              Admin
            </TabsTrigger>
          </TabsList>

          {/* My Policies Tab */}
          <TabsContent value="policies">
            <Card className="bg-card border-border/40">
              <CardHeader>
                <CardTitle className="text-primary">Active Insurance Policies</CardTitle>
                <CardDescription>Manage your current insurance coverage and view policy details</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="ml-2 text-muted-foreground">Loading policies...</span>
                  </div>
                ) : userPolicies.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {isConnected ? "No policies found. Create your first policy in the 'Buy Insurance' tab." : "Connect your wallet to view your policies."}
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border/40">
                        <TableHead className="text-primary">Asset</TableHead>
                        <TableHead className="text-primary">Strike Price</TableHead>
                        <TableHead className="text-primary">Coverage</TableHead>
                        <TableHead className="text-primary">Premium</TableHead>
                        <TableHead className="text-primary">Expires</TableHead>
                        <TableHead className="text-primary">Status</TableHead>
                        <TableHead className="text-primary">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {userPolicies.map((policy) => (
                        <TableRow key={policy.id} className="border-border/40">
                          <TableCell className="font-medium">{policy.assetSymbol}</TableCell>
                          <TableCell>${policy.strikePrice}</TableCell>
                          <TableCell>${policy.coverageAmount}</TableCell>
                          <TableCell>{policy.monthlyPremium} KALE</TableCell>
                          <TableCell>{policy.expirationDate}</TableCell>
                          <TableCell>{getStatusBadge(policy.status)}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-2">
                              {policy.status === 'Expiring Soon' && (
                                <Button 
                                  size="sm" 
                                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                                  onClick={() => handlePayPremium(policy.id)}
                                  disabled={isSubmitting}
                                >
                                  {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Renew'}
                                </Button>
                              )}
                              {(policy.status === 'Active' || policy.status === 'Expiring Soon') && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-primary/20 text-primary hover:bg-primary/10 bg-transparent"
                                    onClick={() => handleCheckClaim(policy.id)}
                                    disabled={isSubmitting}
                                  >
                                    {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Check Claim'}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-green-500/20 text-green-600 hover:bg-green-500/10 bg-transparent"
                                    onClick={async () => {
                                      setIsSubmitting(true)
                                      try {
                                        await claimLoyaltyRewards(policy.id)
                                      } catch (e) { console.error(e) } finally { setIsSubmitting(false) }
                                    }}
                                  >
                                    {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Claim Loyalty'}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-blue-500/20 text-blue-600 hover:bg-blue-500/10 bg-transparent"
                                    onClick={async () => {
                                      setIsSubmitting(true)
                                      try {
                                        await submitClaimForVote(policy.id)
                                      } catch (e) { console.error(e) } finally { setIsSubmitting(false) }
                                    }}
                                  >
                                    {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Submit Claim'}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-destructive/20 text-destructive hover:bg-destructive/10 bg-transparent"
                                    onClick={() => handleCancelPolicy(policy.id)}
                                    disabled={isSubmitting}
                                  >
                                    {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Cancel'}
                                  </Button>
                                </>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-blue-500/20 text-blue-600 hover:bg-blue-500/10 bg-transparent"
                                onClick={() => setPaymentHistoryModal({ isOpen: true, policyId: policy.id })}
                              >
                                <History className="w-3 h-3 mr-1" />
                                History
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Buy Insurance Tab */}
          <TabsContent value="buy">
            <Card className="bg-card border-border/40">
              <CardHeader>
                <CardTitle className="text-primary">Purchase New Insurance Policy</CardTitle>
                <CardDescription>Create a new insurance policy with custom parameters</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <form onSubmit={handleCreatePolicy}>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="asset" className="text-primary">
                          Asset Symbol
                        </Label>
                        <select
                          id="asset"
                          value={policyForm.assetSymbol}
                          onChange={(e) => setPolicyForm(prev => ({ ...prev, assetSymbol: e.target.value }))}
                          className="w-full h-10 rounded-md bg-input border border-border/40 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                          required
                        >
                          <option value="" disabled>Select asset</option>
                          {/* FX oracle */}
                          <optgroup label="FX (USD base)">
                            <option value="EUR">EUR</option>
                            <option value="GBP">GBP</option>
                            <option value="CHF">CHF</option>
                            <option value="CAD">CAD</option>
                            <option value="MXN">MXN</option>
                            <option value="ARS">ARS</option>
                            <option value="BRL">BRL</option>
                            <option value="THB">THB</option>
                            <option value="XAU">XAU</option>
                          </optgroup>
                          {/* External CEX & DEX oracle */}
                          <optgroup label="Crypto (USD base)">
                            <option value="BTC">BTC</option>
                            <option value="ETH">ETH</option>
                            <option value="USDT">USDT</option>
                            <option value="XRP">XRP</option>
                            <option value="SOL">SOL</option>
                            <option value="USDC">USDC</option>
                            <option value="ADA">ADA</option>
                            <option value="AVAX">AVAX</option>
                            <option value="DOT">DOT</option>
                            <option value="MATIC">MATIC</option>
                            <option value="LINK">LINK</option>
                            <option value="DAI">DAI</option>
                            <option value="ATOM">ATOM</option>
                            <option value="UNI">UNI</option>
                            <option value="EURC">EURC</option>
                          </optgroup>
                          {/* Stellar Pubnet (USDC base) - requires mapped token address */}
                          <optgroup label="Stellar Pubnet (USDC base)">
                            <option value="XLM">XLM</option>
                            <option value="AQUA">AQUA</option>
                            <option value="SSLX">SSLX</option>
                            <option value="yUSDC">yUSDC</option>
                            <option value="BTCLN">BTCLN</option>
                          </optgroup>
                        </select>
                      </div>
                      <div>
                        <Label htmlFor="strike" className="text-primary">
                          Strike Price (USD)
                        </Label>
                        <Input
                          id="strike"
                          type="number"
                          step="0.00000000000001" // 14 decimals
                          value={policyForm.strikePrice}
                          onChange={(e) => setPolicyForm(prev => ({ ...prev, strikePrice: e.target.value }))}
                          placeholder="0.35883410218586"
                          className="bg-input border-border/40 focus:border-primary"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="coverage" className="text-primary">
                          Coverage Amount ($)
                        </Label>
                        <Input
                          id="coverage"
                          type="number"
                          step="0.01"
                          value={policyForm.coverageAmount}
                          onChange={(e) => setPolicyForm(prev => ({ ...prev, coverageAmount: e.target.value }))}
                          placeholder="10000"
                          className="bg-input border-border/40 focus:border-primary"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="premium" className="text-primary">
                          Monthly Premium (KALE)
                        </Label>
                        <Input
                          id="premium"
                          type="number"
                          step="0.01"
                          value={policyForm.monthlyPremium}
                          onChange={(e) => setPolicyForm(prev => ({ ...prev, monthlyPremium: e.target.value }))}
                          placeholder="500"
                          className="bg-input border-border/40 focus:border-primary"
                          required
                        />
                      </div>
                      <div className="pt-6">
                        <Button 
                          type="submit"
                          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                          disabled={!isConnected || isSubmitting}
                        >
                          {isSubmitting ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Plus className="w-4 h-4 mr-2" />
                          )}
                          {isSubmitting ? 'Creating Policy...' : 'Purchase Policy'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </form>

                <div className="border-t border-border/40 pt-6">
                  <h4 className="font-semibold mb-4 text-primary">Policy Summary</h4>
                  <div className="bg-muted/20 p-4 rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Monthly Premium:</span>
                      <span className="text-primary font-medium">
                        {policyForm.monthlyPremium || '0'} KALE
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Coverage Amount:</span>
                      <span className="text-primary font-medium">
                        ${policyForm.coverageAmount || '0'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Coverage Ratio:</span>
                      <span className="text-primary font-medium">
                        {policyForm.coverageAmount && policyForm.monthlyPremium 
                          ? `${(parseFloat(policyForm.coverageAmount) / parseFloat(policyForm.monthlyPremium)).toFixed(1)}:1`
                          : '0:1'
                        }
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Oracle Source:</span>
                      <span className="text-primary font-medium">Reflector Network</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pool Stats Tab */}
          <TabsContent value="pool">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-card border-border/40">
                <CardHeader>
                  <CardTitle className="text-primary">Insurance Pool</CardTitle>
                  <CardDescription>Current pool statistics and liquidity information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total Pool Balance</span>
                    <span className="text-2xl font-bold text-primary">
                      {isLoading ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                      ) : (
                        `${poolStats?.poolBalance || '0'} KALE`
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Available Liquidity</span>
                    <span className="text-lg font-semibold text-primary">
                      {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        `${poolStats?.availableLiquidity || '0'} KALE`
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Utilization Rate</span>
                    <span className="text-lg font-semibold text-primary">
                      {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        poolStats?.utilizationRate || '0%'
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Active Policies</span>
                    <span className="text-lg font-semibold text-primary">
                      {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        poolStats?.activePolicyCount || '0'
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total Shares</span>
                    <span className="text-lg font-semibold text-primary">
                      {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        `${poolStats?.totalShares || '0'} SH`
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Risk Score</span>
                    <span className="text-lg font-semibold text-primary">
                      {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        `${poolStats?.riskScore || '0'}`
                      )}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border/40">
                <CardHeader>
                  <CardTitle className="text-primary">Add / Withdraw Liquidity</CardTitle>
                  <CardDescription>Provide liquidity to earn fees; withdraw by burning shares</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form onSubmit={handleAddLiquidity}>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="liquidity" className="text-primary">
                          Add Amount (KALE)
                        </Label>
                        <Input
                          id="liquidity"
                          type="number"
                          step="0.01"
                          value={liquidityAmount}
                          onChange={(e) => setLiquidityAmount(e.target.value)}
                          placeholder="1000"
                          className="bg-input border-border/40 focus:border-primary"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4 bg-muted/20 p-4 rounded-lg">
                        <div className="space-y-1">
                          <div className="text-sm text-muted-foreground">Your LP Shares</div>
                          <div className="text-primary font-medium">{lpShares} SH</div>
                        </div>
                        <div className="space-y-1">
                          <div className="text-sm text-muted-foreground">Share Value</div>
                          <div className="text-primary font-medium">{lpShareValue} KALE</div>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="withdraw" className="text-primary">
                          Withdraw Shares (SH)
                        </Label>
                        <Input
                          id="withdraw"
                          type="number"
                          step="0.01"
                          value={withdrawShares}
                          onChange={(e) => setWithdrawShares(e.target.value)}
                          placeholder="100"
                          className="bg-input border-border/40 focus:border-primary"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Button 
                          type="submit"
                          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                          disabled={!isConnected || isSubmitting || !liquidityAmount}
                        >
                          {isSubmitting ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Plus className="w-4 h-4 mr-2" />
                          )}
                          {isSubmitting ? 'Adding...' : 'Add Liquidity'}
                        </Button>
                        <Button 
                          type="button"
                          variant="outline"
                          className="w-full border-destructive/20 text-destructive hover:bg-destructive/10"
                          disabled={!isConnected || isSubmitting || !withdrawShares}
                          onClick={async () => {
                            setIsSubmitting(true)
                            try {
                              await withdrawLiquidity(withdrawShares)
                              setWithdrawShares('')
                              const info = await getLpInfo()
                              setLpShares(info.shares)
                              setLpShareValue(info.shareValue)
                            } catch (e) {
                              console.error('Withdraw failed', e)
                            } finally {
                              setIsSubmitting(false)
                            }
                          }}
                        >
                          {isSubmitting ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : null}
                          Withdraw
                        </Button>
                      </div>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="mt-6">
              <EventsMonitor />
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            {(() => {
              const AnalyticsCharts = require("@/components/dashboard/analytics-charts").default
              return <AnalyticsCharts />
            })()}
          </TabsContent>

          {/* Claims Tab */}
          <TabsContent value="claims">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-card border-border/40">
                <CardHeader>
                  <CardTitle className="text-primary">Vote on Claims</CardTitle>
                  <CardDescription>Cast votes on open claims and finalize results</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-primary" htmlFor="claimIdVote">Claim ID</Label>
                      <Input id="claimIdVote" className="bg-input border-border/40 focus:border-primary" placeholder="e.g., 1" onChange={(e) => (stateRef.claimIdVote = e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-primary" htmlFor="support">Support?</Label>
                      <select id="support" className="bg-input border border-border/40 rounded-md h-10 px-3 text-sm" onChange={(e) => (stateRef.support = e.target.value === 'yes')}>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                      disabled={!isConnected || isSubmitting}
                      onClick={async () => {
                        setIsSubmitting(true)
                        try {
                          await voteOnClaim(stateRef.claimIdVote || '0', stateRef.support ?? true)
                        } catch (e) { console.error(e) } finally { setIsSubmitting(false) }
                      }}
                    >
                      {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Gavel className="w-4 h-4 mr-2" />}
                      Vote
                    </Button>
                    <Button
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                      variant="default"
                      disabled={!isConnected || isSubmitting}
                      onClick={async () => {
                        setIsSubmitting(true)
                        try {
                          await finalizeClaimVote(stateRef.claimIdVote || '0')
                        } catch (e) { console.error(e) } finally { setIsSubmitting(false) }
                      }}
                    >
                      {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                      Finalize
                    </Button>
                  </div>
                  <div className="border-t border-border/40 pt-4">
                    <Label className="text-primary" htmlFor="flashAmount">Flash Claim Amount (KALE)</Label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-2">
                      <Input id="flashPolicy" className="bg-input border-border/40 focus:border-primary" placeholder="Policy ID" onChange={(e) => (stateRef.flashPolicy = e.target.value)} />
                      <Input id="flashAmount" className="bg-input border-border/40 focus:border-primary" placeholder="Amount" onChange={(e) => (stateRef.flashAmount = e.target.value)} />
                      <Button
                        className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                        disabled={!isConnected || isSubmitting}
                        onClick={async () => {
                          setIsSubmitting(true)
                          try {
                            await flashClaim(stateRef.flashPolicy || '0', stateRef.flashAmount || '0')
                          } catch (e) { console.error(e) } finally { setIsSubmitting(false) }
                        }}
                      >
                        {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Zap className="w-4 h-4 mr-2" />}
                        Flash Claim
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border/40">
                <CardHeader>
                  <CardTitle className="text-primary">Process Monthly Renewals</CardTitle>
                  <CardDescription>Trigger monthly premium renewals</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                    disabled={!isConnected || isSubmitting}
                    onClick={async () => {
                      setIsSubmitting(true)
                      try {
                        await processMonthlyRenewals()
                      } catch (e) { console.error(e) } finally { setIsSubmitting(false) }
                    }}
                  >
                    {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    Run Renewals
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Admin Tab */}
          <TabsContent value="admin">
            <Card className="bg-card border-border/40">
              <CardHeader>
                <CardTitle className="text-primary">Admin Controls</CardTitle>
                <CardDescription>Protocol parameters and per-policy adjustments</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-primary" htmlFor="policyAdjust">Policy ID</Label>
                    <Input id="policyAdjust" className="bg-input border-border/40 focus:border-primary" placeholder="e.g., 1" onChange={(e) => (stateRef.adjustPolicy = e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-primary" htmlFor="newPremium">New Premium (KALE)</Label>
                    <Input id="newPremium" className="bg-input border-border/40 focus:border-primary" placeholder="500" onChange={(e) => (stateRef.newPremium = e.target.value)} />
                  </div>
                  <div className="flex items-end">
                    <Button
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                      disabled={!isConnected || isSubmitting}
                      onClick={async () => {
                        setIsSubmitting(true)
                        try {
                          await adjustPremium(stateRef.adjustPolicy || '0', stateRef.newPremium || '0')
                        } catch (e) { console.error(e) } finally { setIsSubmitting(false) }
                      }}
                    >
                      {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Percent className="w-4 h-4 mr-2" />}
                      Adjust Premium
                    </Button>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-primary" htmlFor="bps">Protocol Fee (bps)</Label>
                    <Input id="bps" className="bg-input border-border/40 focus:border-primary" placeholder="100" onChange={(e) => (stateRef.bps = e.target.value)} />
                  </div>
                  <div className="flex items-end">
                    <Button
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                      disabled={!isConnected || isSubmitting}
                      onClick={async () => {
                        setIsSubmitting(true)
                        try {
                          await setProtocolFeeBps(parseInt(stateRef.bps || '0', 10))
                        } catch (e) { console.error(e) } finally { setIsSubmitting(false) }
                      }}
                    >
                      {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Percent className="w-4 h-4 mr-2" />}
                      Set Protocol Fee
                    </Button>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-primary" htmlFor="treasury">Treasury Address</Label>
                    <Input id="treasury" className="bg-input border-border/40 focus:border-primary" placeholder="G..." onChange={(e) => (stateRef.treasury = e.target.value)} />
                  </div>
                  <div className="flex items-end">
                    <Button
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                      disabled={!isConnected || isSubmitting}
                      onClick={async () => {
                        setIsSubmitting(true)
                        try {
                          await setTreasury(stateRef.treasury || '')
                        } catch (e) { console.error(e) } finally { setIsSubmitting(false) }
                      }}
                    >
                      {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Landmark className="w-4 h-4 mr-2" />}
                      Set Treasury
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Payment History Modal */}
      <PaymentHistory
        policyId={paymentHistoryModal.policyId}
        isOpen={paymentHistoryModal.isOpen}
        onClose={() => setPaymentHistoryModal({ isOpen: false, policyId: '' })}
      />
    </div>
  )
}
