"use client"

import * as React from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts"
import { TrendingUp, Shield, DollarSign, Activity, BarChart3 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useContract } from "@/components/contract/contract-provider"

// Derived data builder from provider monthlySeries
function buildPoolData(series: { months: string[]; premiums: number[]; claims: number[]; pool: number[]; util: number[] }) {
  return series.months.map((m, i) => ({
    date: m,
    poolBalance: series.pool[i] ?? 0,
    premiums: series.premiums[i] ?? 0,
    claims: series.claims[i] ?? 0,
    utilization: series.util[i] ?? 0,
  }))
}

const policyStatesData = [
  { state: "Active", count: 45, fill: "hsl(142, 76%, 36%)" },
  { state: "Expiring", count: 12, fill: "hsl(38, 92%, 50%)" },
  { state: "Canceled", count: 8, fill: "hsl(220, 13%, 46%)" },
  { state: "Expired", count: 15, fill: "hsl(0, 84%, 60%)" },
]

const assetData = [
  { asset: "XLM", coverage: 500000, fill: "hsl(217, 91%, 60%)" },
  { asset: "USDC", coverage: 300000, fill: "hsl(142, 76%, 36%)" },
  { asset: "BTC", coverage: 200000, fill: "hsl(38, 92%, 50%)" },
  { asset: "ETH", coverage: 150000, fill: "hsl(220, 13%, 46%)" },
  { asset: "Other", coverage: 100000, fill: "hsl(0, 84%, 60%)" },
]

const monthlyActivityData = [
  { month: "Jan", policies: 20, claims: 5, premiums: 15 },
  { month: "Feb", policies: 25, claims: 7, premiums: 18 },
  { month: "Mar", policies: 30, claims: 6, premiums: 22 },
  { month: "Apr", policies: 35, claims: 8, premiums: 25 },
  { month: "May", policies: 40, claims: 9, premiums: 28 },
  { month: "Jun", policies: 45, claims: 10, premiums: 32 },
]

const chartConfig = {
  poolBalance: {
    label: "Pool Balance",
    color: "var(--chart-1)",
  },
  premiums: {
    label: "Premiums",
    color: "var(--chart-2)",
  },
  claims: {
    label: "Claims",
    color: "var(--chart-3)",
  },
  utilization: {
    label: "Utilization %",
    color: "var(--chart-4)",
  },
  active: {
    label: "Active",
    color: "hsl(142, 76%, 36%)",
  },
  expiring: {
    label: "Expiring",
    color: "hsl(38, 92%, 50%)",
  },
  canceled: {
    label: "Canceled",
    color: "hsl(220, 13%, 46%)",
  },
  expired: {
    label: "Expired",
    color: "hsl(0, 84%, 60%)",
  },
  xlm: {
    label: "XLM",
    color: "hsl(217, 91%, 60%)",
  },
  usdc: {
    label: "USDC",
    color: "hsl(142, 76%, 36%)",
  },
  btc: {
    label: "BTC",
    color: "hsl(38, 92%, 50%)",
  },
  eth: {
    label: "ETH",
    color: "hsl(220, 13%, 46%)",
  },
  other: {
    label: "Other",
    color: "hsl(0, 84%, 60%)",
  },
}

export function PoolBalanceChart() {
  const { poolStats, isLoading, monthlySeries } = useContract()
  const [timeRange, setTimeRange] = React.useState("90d")

  const seriesData = React.useMemo(() => buildPoolData(monthlySeries), [monthlySeries])
  const nowPoint = poolStats ? [{
    date: new Date().toISOString().slice(0, 7),
    poolBalance: parseFloat(poolStats.poolBalance),
    premiums: 0,
    claims: parseFloat(poolStats.claimsPaid),
    utilization: parseFloat(poolStats.utilizationRate)
  }] : []
  const data = seriesData.length ? seriesData : nowPoint

  const filteredData = data.filter((item) => {
    const date = new Date(item.date + "-01")
    const now = new Date()
    let daysToSubtract = 90
    if (timeRange === "30d") {
      daysToSubtract = 30
    } else if (timeRange === "7d") {
      daysToSubtract = 7
    }
    const startDate = new Date(now)
    startDate.setDate(startDate.getDate() - daysToSubtract)
    return date >= startDate
  })

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-card to-card/50 border-border/40 shadow-lg">
        <CardContent className="flex items-center justify-center h-[300px]">
          <div className="text-muted-foreground">Loading pool data...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-gradient-to-br from-card to-card/50 border-border/40 shadow-lg">
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
        <div className="grid flex-1 gap-1">
          <CardTitle className="text-primary flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Pool Balance Analytics
          </CardTitle>
          <CardDescription>
            Track pool health, premiums, and claims over time
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTimeRange("90d")}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              timeRange === "90d" 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            3 months
          </button>
          <button
            onClick={() => setTimeRange("30d")}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              timeRange === "30d" 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            30 days
          </button>
          <button
            onClick={() => setTimeRange("7d")}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              timeRange === "7d" 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            7 days
          </button>
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="fillPool" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="hsl(142, 76%, 36%)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="hsl(142, 76%, 36%)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillPremiums" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="hsl(217, 91%, 60%)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="hsl(217, 91%, 60%)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillClaims" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="hsl(0, 84%, 60%)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="hsl(0, 84%, 60%)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tick={{ fill: "hsl(var(--muted-foreground))" }}
              tickFormatter={(value) => {
                const date = new Date(value + "-01")
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                })
              }}
            />
            <YAxis tick={{ fill: "hsl(var(--muted-foreground))" }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
              labelFormatter={(value) => {
                return new Date(value + "-01").toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                })
              }}
            />
            <Area
              dataKey="poolBalance"
              type="monotone"
              fill="url(#fillPool)"
              stroke="hsl(142, 76%, 36%)"
              strokeWidth={2}
              stackId="a"
            />
            <Area
              dataKey="premiums"
              type="monotone"
              fill="url(#fillPremiums)"
              stroke="hsl(217, 91%, 60%)"
              strokeWidth={2}
              stackId="a"
            />
            <Area
              dataKey="claims"
              type="monotone"
              fill="url(#fillClaims)"
              stroke="hsl(0, 84%, 60%)"
              strokeWidth={2}
              stackId="a"
            />
            <Legend />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export function PolicyStatesChart() {
  const { userPolicies, isLoading } = useContract()

  // Process real policy data
  const policyStateCounts = React.useMemo(() => {
    if (!userPolicies || userPolicies.length === 0) {
      return {
        Active: 0,
        Expiring: 0,
        Canceled: 0,
        Expired: 0
      }
    }

    return userPolicies.reduce((acc, policy) => {
      const status = policy.status
      acc[status as keyof typeof acc] = (acc[status as keyof typeof acc] || 0) + 1
      return acc
    }, {
      Active: 0,
      Expiring: 0,
      Canceled: 0,
      Expired: 0
    })
  }, [userPolicies])

  const policyStatesData = [
    { state: "Active", count: policyStateCounts.Active, fill: "hsl(142, 76%, 36%)" },
    { state: "Expiring", count: policyStateCounts.Expiring, fill: "hsl(38, 92%, 50%)" },
    { state: "Canceled", count: policyStateCounts.Canceled, fill: "hsl(220, 13%, 46%)" },
    { state: "Expired", count: policyStateCounts.Expired, fill: "hsl(0, 84%, 60%)" },
  ].filter(item => item.count > 0) // Only show states with policies

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-card to-card/50 border-border/40 shadow-lg">
        <CardContent className="flex items-center justify-center h-[300px]">
          <div className="text-muted-foreground">Loading policy data...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-gradient-to-br from-card to-card/50 border-border/40 shadow-lg">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-primary flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Policy Distribution
        </CardTitle>
        <CardDescription>Current status of all policies</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <Pie 
              data={policyStatesData} 
              dataKey="count" 
              label={({ state, count }) => `${state}: ${count}`}
              nameKey="state"
              cx="50%"
              cy="50%"
              outerRadius={100}
              innerRadius={40}
            >
              {policyStatesData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
      <div className="flex justify-center gap-4 mt-4 pb-4">
        {policyStatesData.map((item) => (
          <div key={item.state} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: item.fill }}
            />
            <span className="text-sm text-muted-foreground">
              {item.state}: {item.count}
            </span>
          </div>
        ))}
      </div>
    </Card>
  )
}



export function MonthlyActivityChart() {
  return (
    <Card className="bg-gradient-to-br from-card to-card/50 border-border/40 shadow-lg">
      <CardHeader className="items-center pb-4">
        <CardTitle className="text-primary flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Monthly Activity
        </CardTitle>
        <CardDescription>Policies, claims, and premiums by month</CardDescription>
      </CardHeader>
      <CardContent className="pb-0">
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={monthlyActivityData}>
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <PolarGrid gridType="circle" radialLines={false} />
            <PolarAngleAxis dataKey="month" />
            <Radar
              dataKey="policies"
              fill="hsl(142, 76%, 36%)"
              fillOpacity={0.3}
              stroke="hsl(142, 76%, 36%)"
              strokeWidth={2}
              dot={{
                r: 4,
                fillOpacity: 1,
              }}
            />
            <Radar
              dataKey="claims"
              fill="hsl(0, 84%, 60%)"
              fillOpacity={0.3}
              stroke="hsl(0, 84%, 60%)"
              strokeWidth={2}
              dot={{
                r: 4,
                fillOpacity: 1,
              }}
            />
            <Radar
              dataKey="premiums"
              fill="hsl(217, 91%, 60%)"
              fillOpacity={0.3}
              stroke="hsl(217, 91%, 60%)"
              strokeWidth={2}
              dot={{
                r: 4,
                fillOpacity: 1,
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
      <div className="flex justify-center gap-6 mt-4 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-sm text-muted-foreground">Policies</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-sm text-muted-foreground">Claims</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-sm text-muted-foreground">Premiums</span>
        </div>
      </div>
    </Card>
  )
}

export function PremiumsClaimsChart() {
  const { poolStats, isLoading, monthlySeries } = useContract()
  const [activeChart, setActiveChart] = React.useState<"premiums" | "claims">("premiums")

  // Build series from monthlySeries
  const data = React.useMemo(() => buildPoolData(monthlySeries), [monthlySeries])

  const total = React.useMemo(
    () => ({
      premiums: data.reduce((s, d) => s + (d.premiums || 0), 0),
      claims: data.reduce((s, d) => s + (d.claims || 0), 0),
    }),
    [data]
  )

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-card to-card/50 border-border/40 shadow-lg">
        <CardContent className="flex items-center justify-center h-[300px]">
          <div className="text-muted-foreground">Loading premium data...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-gradient-to-br from-card to-card/50 border-border/40 shadow-lg">
      <CardHeader className="flex flex-col items-stretch border-b !p-0 sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:!py-0">
          <CardTitle className="text-primary flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Premiums vs Claims
          </CardTitle>
          <CardDescription>
            Monthly comparison of inflows and outflows
          </CardDescription>
        </div>
        <div className="flex">
          {(["premiums", "claims"] as const).map((key) => {
            return (
              <button
                key={key}
                data-active={activeChart === key}
                className="data-[active=true]:bg-muted/50 relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l sm:border-t-0 sm:border-l sm:px-8 sm:py-6"
                onClick={() => setActiveChart(key)}
              >
                <span className="text-muted-foreground text-xs">
                  {chartConfig[key].label}
                </span>
                <span className="text-lg leading-none font-bold sm:text-3xl">
                  ${(total[key] / 1000).toFixed(0)}K
                </span>
              </button>
            )
          })}
        </div>
      </CardHeader>
      <CardContent className="px-2 sm:p-6">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart
            data={data}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value: string) => {
                const date = new Date(value + "-01")
                return date.toLocaleDateString("en-US", {
                  month: "short",
                })
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
              labelFormatter={(value: string) => {
                return new Date(value + "-01").toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                })
              }}
            />
            <Bar dataKey={activeChart} fill={chartConfig[activeChart].color} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export default function AnalyticsCharts() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <div className="md:col-span-2">
        <PoolBalanceChart />
      </div>
      <PolicyStatesChart />
      <MonthlyActivityChart />
      <div className="md:col-span-2">
        <PremiumsClaimsChart />
      </div>
    </div>
  )
}
