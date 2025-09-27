'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useContract } from "@/components/contract/contract-provider"
import { TrendingUp, TrendingDown, DollarSign, Shield, Activity, Clock } from "lucide-react"

export function PolicyAnalytics() {
  const { userPolicies, poolStats } = useContract()

  const analytics = useMemo(() => {
    if (!userPolicies.length) {
      return {
        totalPremiumsPaid: '0',
        totalCoverage: '0',
        averagePremium: '0',
        activePolicies: 0,
        expiringPolicies: 0,
        coverageUtilization: 0,
        monthlyCommitment: '0',
        riskDistribution: {
          low: 0,
          medium: 0,
          high: 0
        }
      }
    }

    const totalPremiumsPaid = userPolicies.reduce((sum, policy) => 
      sum + parseFloat(policy.totalPremiumsPaid), 0
    )

    const totalCoverage = userPolicies.reduce((sum, policy) => 
      sum + parseFloat(policy.coverageAmount), 0
    )

    const activePolicies = userPolicies.filter(p => p.status === 'Active').length
    const expiringPolicies = userPolicies.filter(p => p.status === 'Expiring Soon').length

    const monthlyCommitment = userPolicies
      .filter(p => p.status === 'Active' || p.status === 'Expiring Soon')
      .reduce((sum, policy) => sum + parseFloat(policy.monthlyPremium), 0)

    const averagePremium = userPolicies.length > 0 
      ? monthlyCommitment / userPolicies.length 
      : 0

    // Calculate coverage utilization (how much of pool balance user's coverage represents)
    const poolBalanceNum = parseFloat(poolStats?.poolBalance || '0')
    const coverageUtilization = poolBalanceNum > 0 
      ? (totalCoverage / poolBalanceNum) * 100 
      : 0

    // Risk distribution based on coverage ratio
    const riskDistribution = userPolicies.reduce((acc, policy) => {
      const coverageRatio = parseFloat(policy.coverageAmount) / parseFloat(policy.monthlyPremium)
      if (coverageRatio < 10) acc.low++
      else if (coverageRatio < 50) acc.medium++
      else acc.high++
      return acc
    }, { low: 0, medium: 0, high: 0 })

    return {
      totalPremiumsPaid: totalPremiumsPaid.toFixed(2),
      totalCoverage: totalCoverage.toFixed(2),
      averagePremium: averagePremium.toFixed(2),
      activePolicies,
      expiringPolicies,
      coverageUtilization: Math.min(coverageUtilization, 100),
      monthlyCommitment: monthlyCommitment.toFixed(2),
      riskDistribution
    }
  }, [userPolicies, poolStats])

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'bg-green-500'
      case 'medium': return 'bg-yellow-500'
      case 'high': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Portfolio Overview */}
      <Card className="bg-card border-border/40">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
            <Shield className="w-4 h-4 mr-2" />
            Portfolio Value
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <div className="text-2xl font-bold text-primary">${analytics.totalCoverage}</div>
            <p className="text-xs text-muted-foreground">Total Coverage</p>
          </div>
          <div>
            <div className="text-lg font-semibold text-green-600">{analytics.totalPremiumsPaid} KALE</div>
            <p className="text-xs text-muted-foreground">Total Premiums Paid</p>
          </div>
        </CardContent>
      </Card>

      {/* Policy Status */}
      <Card className="bg-card border-border/40">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
            <Activity className="w-4 h-4 mr-2" />
            Policy Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm">Active Policies</span>
            <span className="font-semibold text-green-600">{analytics.activePolicies}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">Expiring Soon</span>
            <span className="font-semibold text-orange-600">{analytics.expiringPolicies}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">Total Policies</span>
            <span className="font-semibold text-primary">{userPolicies.length}</span>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Commitment */}
      <Card className="bg-card border-border/40">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
            <DollarSign className="w-4 h-4 mr-2" />
            Monthly Commitment
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <div className="text-2xl font-bold text-primary">{analytics.monthlyCommitment} KALE</div>
            <p className="text-xs text-muted-foreground">Total Monthly Premiums</p>
          </div>
          <div>
            <div className="text-lg font-semibold">{analytics.averagePremium} KALE</div>
            <p className="text-xs text-muted-foreground">Average Premium</p>
          </div>
        </CardContent>
      </Card>

      {/* Coverage Utilization */}
      <Card className="bg-card border-border/40">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
            <TrendingUp className="w-4 h-4 mr-2" />
            Pool Utilization
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm">Your Coverage Share</span>
              <span className="text-sm font-medium">{analytics.coverageUtilization.toFixed(2)}%</span>
            </div>
            <Progress value={analytics.coverageUtilization} className="h-2" />
          </div>
          <p className="text-xs text-muted-foreground">
            Percentage of pool balance your coverage represents
          </p>
        </CardContent>
      </Card>

      {/* Risk Distribution */}
      <Card className="bg-card border-border/40 md:col-span-2">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
            <Clock className="w-4 h-4 mr-2" />
            Risk Distribution
          </CardTitle>
          <CardDescription>
            Distribution of your policies by coverage ratio
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className={`w-12 h-12 rounded-full ${getRiskColor('low')} mx-auto mb-2 flex items-center justify-center text-white font-bold`}>
                {analytics.riskDistribution.low}
              </div>
              <p className="text-xs font-medium">Low Risk</p>
              <p className="text-xs text-muted-foreground">Ratio &lt; 10:1</p>
            </div>
            <div className="text-center">
              <div className={`w-12 h-12 rounded-full ${getRiskColor('medium')} mx-auto mb-2 flex items-center justify-center text-white font-bold`}>
                {analytics.riskDistribution.medium}
              </div>
              <p className="text-xs font-medium">Medium Risk</p>
              <p className="text-xs text-muted-foreground">Ratio 10-50:1</p>
            </div>
            <div className="text-center">
              <div className={`w-12 h-12 rounded-full ${getRiskColor('high')} mx-auto mb-2 flex items-center justify-center text-white font-bold`}>
                {analytics.riskDistribution.high}
              </div>
              <p className="text-xs font-medium">High Risk</p>
              <p className="text-xs text-muted-foreground">Ratio &gt; 50:1</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
