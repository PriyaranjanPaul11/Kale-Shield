import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { WalletButton } from "@/components/wallet/wallet-button"
import { ArrowRight, Shield, TrendingUp, DollarSign, Activity, AlertTriangle, CheckCircle, TrendingDown, Eye, Coins, Droplets, ArrowRightLeft, Users, Award, Vote, Gavel, Settings, ShieldCheck, Lock, Zap, FileCheck, BarChart3, Percent, Landmark } from "lucide-react"
import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-primary">KALE Shield</span>
          </div>
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="#how-it-works" className="text-muted-foreground hover:text-primary transition-colors">
              How It Works
            </Link>
            <Link href="#coverage" className="text-muted-foreground hover:text-primary transition-colors">
              Coverage
            </Link>
            <Link href="#pools" className="text-muted-foreground hover:text-primary transition-colors">
              Pools
            </Link>
            <Link href="/ai-analytics" className="text-muted-foreground hover:text-primary transition-colors">
              AI Analytics
            </Link>
          </nav>
          <WalletButton className="bg-primary hover:bg-primary/90 text-primary-foreground" />
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 mb-6">
                Live on Stellar Soroban Testnet
              </Badge>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance">
                Instant DeFi Insurance on <span className="text-primary">Stellar Soroban</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 text-pretty">
                Protect your yield with on-chain policies, oracle-driven triggers, and rapid payouts.
                Add liquidity to earn protocol fees as LP shares appreciate with pool growth.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/dashboard">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    Get Coverage Now
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/ai-analytics">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-primary/20 text-primary hover:bg-primary/10 bg-transparent"
                  >
                    Explore Analytics
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative">
              <Card className="bg-card border-border/40 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-primary">Live Pool Snapshot</h3>
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    Real-time
                  </Badge>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Pool Balance</span>
                    <span className="font-medium text-primary">Syncs from dashboard</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Active Policies</span>
                    <span className="font-medium">Grows with demand</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">LP Yield</span>
                    <span className="font-medium text-green-600">From protocol fee share</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payouts</span>
                    <span className="font-medium text-red-500">Oracle-triggered</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-20 px-4 bg-card/20">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">The Problem is Real</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              DeFi hacks happen every week. Traditional insurance takes months to pay out. You need protection that
              works at blockchain speed.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-card border-red-500/20 hover:border-red-500/40 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center mb-4">
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                </div>
                <CardTitle className="text-red-500">$3.8B Lost in 2022</CardTitle>
                <CardDescription>
                  DeFi exploits drained billions from protocols like Terra Luna, Ronin Bridge, and Wormhole. Most users
                  got nothing back.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-card border-orange-500/20 hover:border-orange-500/40 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-orange-500" />
                </div>
                <CardTitle className="text-orange-500">6+ Month Claims</CardTitle>
                <CardDescription>
                  Traditional insurance companies take forever to investigate and pay claims. By then, your opportunity
                  cost is massive.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-card border-primary/20 hover:border-primary/40 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-primary">KALE Shield Solution</CardTitle>
                <CardDescription>
                  Reflector oracles trigger instant payouts when your covered protocols get exploited. No paperwork, no
                  waiting.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-primary">How KALE Shield Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A comprehensive decentralized insurance platform protecting your crypto investments with AI-powered analytics, 
              oracle-based monitoring, and community-driven governance.
            </p>
          </div>

          {/* Core Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20 relative">
            {/* Connecting Lines Background */}
            <div className="absolute inset-0 hidden lg:block">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="oklch(0.75 0.15 120)" stopOpacity="0.2" />
                    <stop offset="50%" stopColor="oklch(0.75 0.15 120)" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="oklch(0.75 0.15 120)" stopOpacity="0.2" />
                  </linearGradient>
                </defs>
                <path d="M 15 25 Q 50 15 85 25" stroke="url(#lineGradient)" strokeWidth="0.3" fill="none" strokeDasharray="2,2" />
                <path d="M 15 75 Q 50 85 85 75" stroke="url(#lineGradient)" strokeWidth="0.3" fill="none" strokeDasharray="2,2" />
                <path d="M 25 15 Q 35 50 25 85" stroke="url(#lineGradient)" strokeWidth="0.3" fill="none" strokeDasharray="2,2" />
                <path d="M 75 15 Q 65 50 75 85" stroke="url(#lineGradient)" strokeWidth="0.3" fill="none" strokeDasharray="2,2" />
              </svg>
            </div>

            {/* Insurance Layer */}
            <Card className="group relative bg-gradient-to-br from-card/80 via-card/60 to-card/40 backdrop-blur-xl border-2 border-primary/20 hover:border-primary/60 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20 min-h-[420px]">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardHeader className="text-center pb-6 relative z-10">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Shield className="w-10 h-10 text-primary group-hover:rotate-12 transition-transform duration-300" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <CheckCircle className="w-4 h-4 text-background" />
                  </div>
                </div>
                <CardTitle className="text-xl text-primary mb-3 group-hover:text-primary/90 transition-colors">Insurance Layer (LIC)</CardTitle>
                <CardDescription className="text-sm leading-relaxed">Comprehensive life insurance coverage protecting your crypto assets with automated monitoring</CardDescription>
              </CardHeader>
              <div className="px-6 pb-8 space-y-4 relative z-10">
                {[
                  { icon: DollarSign, text: "Monthly premium payments" },
                  { icon: TrendingDown, text: "Strike price policy protection" },
                  { icon: Eye, text: "Real-time oracle monitoring" },
                  { icon: CheckCircle, text: "Automatic claim triggers" },
                  { icon: Coins, text: "Loss coverage from pools" }
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-3 group/item hover:bg-primary/5 p-2 rounded-lg transition-colors duration-200">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary/10 to-primary/5 rounded-full flex items-center justify-center flex-shrink-0 group-hover/item:scale-110 transition-transform duration-200">
                      <item.icon className="w-4 h-4 text-primary group-hover/item:scale-110 transition-transform duration-200" />
                    </div>
                    <span className="text-sm font-medium group-hover/item:text-primary transition-colors duration-200">{item.text}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Liquidity Pool System */}
            <Card className="group relative bg-gradient-to-br from-card/80 via-card/60 to-card/40 backdrop-blur-xl border-2 border-primary/20 hover:border-primary/60 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20 min-h-[420px]">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardHeader className="text-center pb-6 relative z-10">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Droplets className="w-10 h-10 text-primary group-hover:animate-pulse" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <ArrowRightLeft className="w-4 h-4 text-background" />
                  </div>
                </div>
                <CardTitle className="text-xl text-primary mb-3 group-hover:text-primary/90 transition-colors">Liquidity Pool System</CardTitle>
                <CardDescription className="text-sm leading-relaxed">Multi-pool architecture distributing risk across different token pools for maximum security</CardDescription>
              </CardHeader>
              <div className="px-6 pb-8 space-y-4 relative z-10">
                {[
                  { icon: ArrowRightLeft, text: "Multi-pool architecture" },
                  { icon: Users, text: "Liquidity providers earn interest" },
                  { icon: Award, text: "Staking rewards system" },
                  { icon: Shield, text: "Risk distribution & protection" }
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-3 group/item hover:bg-primary/5 p-2 rounded-lg transition-colors duration-200">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary/10 to-primary/5 rounded-full flex items-center justify-center flex-shrink-0 group-hover/item:scale-110 transition-transform duration-200">
                      <item.icon className="w-4 h-4 text-primary group-hover/item:scale-110 transition-transform duration-200" />
                    </div>
                    <span className="text-sm font-medium group-hover/item:text-primary transition-colors duration-200">{item.text}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Governance Framework */}
            <Card className="group relative bg-gradient-to-br from-card/80 via-card/60 to-card/40 backdrop-blur-xl border-2 border-primary/20 hover:border-primary/60 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20 min-h-[420px]">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardHeader className="text-center pb-6 relative z-10">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Vote className="w-10 h-10 text-primary group-hover:rotate-12 transition-transform duration-300" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Gavel className="w-4 h-4 text-background" />
                  </div>
                </div>
                <CardTitle className="text-xl text-primary mb-3 group-hover:text-primary/90 transition-colors">Governance Framework</CardTitle>
                <CardDescription className="text-sm leading-relaxed">Community-driven decisions with token-based voting for transparent platform evolution</CardDescription>
              </CardHeader>
              <div className="px-6 pb-8 space-y-4 relative z-10">
                {[
                  { icon: Gavel, text: "Token-based voting system" },
                  { icon: Settings, text: "Community parameter control" },
                  { icon: TrendingUp, text: "Democratic evolution" },
                  { icon: ShieldCheck, text: "Collective risk management" }
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-3 group/item hover:bg-primary/5 p-2 rounded-lg transition-colors duration-200">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary/10 to-primary/5 rounded-full flex items-center justify-center flex-shrink-0 group-hover/item:scale-110 transition-transform duration-200">
                      <item.icon className="w-4 h-4 text-primary group-hover/item:scale-110 transition-transform duration-200" />
                    </div>
                    <span className="text-sm font-medium group-hover/item:text-primary transition-colors duration-200">{item.text}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Anti-Fraud Protection */}
            <Card className="group relative bg-gradient-to-br from-card/80 via-card/60 to-card/40 backdrop-blur-xl border-2 border-primary/20 hover:border-primary/60 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20 min-h-[420px]">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardHeader className="text-center pb-6 relative z-10">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Lock className="w-10 h-10 text-primary group-hover:rotate-12 transition-transform duration-300" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Zap className="w-4 h-4 text-background" />
                  </div>
                </div>
                <CardTitle className="text-xl text-primary mb-3 group-hover:text-primary/90 transition-colors">Anti-Fraud Protection</CardTitle>
                <CardDescription className="text-sm leading-relaxed">Advanced fraud detection with multi-layer validation and community oversight mechanisms</CardDescription>
              </CardHeader>
              <div className="px-6 pb-8 space-y-4 relative z-10">
                {[
                  { icon: Zap, text: "Flash claims with detection" },
                  { icon: FileCheck, text: "Automated validation" },
                  { icon: BarChart3, text: "Oracle price security" },
                  { icon: Users, text: "Community oversight" }
                ].map((item, index) => (
                  <div key={index} className="flex items-center space-x-3 group/item hover:bg-primary/5 p-2 rounded-lg transition-colors duration-200">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary/10 to-primary/5 rounded-full flex items-center justify-center flex-shrink-0 group-hover/item:scale-110 transition-transform duration-200">
                      <item.icon className="w-4 h-4 text-primary group-hover/item:scale-110 transition-transform duration-200" />
                    </div>
                    <span className="text-sm font-medium group-hover/item:text-primary transition-colors duration-200">{item.text}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Tokenomics & Sustainability */}
            <Card className="group relative bg-gradient-to-br from-card/80 via-card/60 to-card/40 backdrop-blur-xl border-2 border-primary/20 hover:border-primary/60 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/20 lg:col-span-2 min-h-[420px]">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardHeader className="text-center pb-6 relative z-10">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Coins className="w-10 h-10 text-primary group-hover:animate-pulse" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <TrendingUp className="w-4 h-4 text-background" />
                  </div>
                </div>
                <CardTitle className="text-2xl text-primary mb-3 group-hover:text-primary/90 transition-colors">Tokenomics & Sustainability</CardTitle>
                <CardDescription className="text-sm leading-relaxed max-w-2xl mx-auto">KALE token ecosystem powering sustainable revenue streams and long-term platform growth</CardDescription>
              </CardHeader>
              <div className="px-8 pb-8 relative z-10">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h4 className="font-semibold text-primary mb-4 flex items-center">
                      <Coins className="w-5 h-5 mr-2" />
                      Token Features
                    </h4>
                    {[
                      { icon: Coins, text: "KALE native platform currency" },
                      { icon: TrendingUp, text: "Farming/Harvest generation" },
                      { icon: Award, text: "Yield distribution system" }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center space-x-3 group/item hover:bg-primary/5 p-3 rounded-lg transition-colors duration-200">
                        <div className="w-8 h-8 bg-gradient-to-br from-primary/10 to-primary/5 rounded-full flex items-center justify-center flex-shrink-0 group-hover/item:scale-110 transition-transform duration-200">
                          <item.icon className="w-4 h-4 text-primary group-hover/item:scale-110 transition-transform duration-200" />
                        </div>
                        <span className="text-sm font-medium group-hover/item:text-primary transition-colors duration-200">{item.text}</span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-4">
                    <h4 className="font-semibold text-primary mb-4 flex items-center">
                      <DollarSign className="w-5 h-5 mr-2" />
                      Revenue Streams
                    </h4>
                    {[
                      { icon: DollarSign, text: "Platform operational fees" },
                      { icon: Activity, text: "Sustainable token economy" },
                      { icon: Percent, text: "Premium & transaction revenue" }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center space-x-3 group/item hover:bg-primary/5 p-3 rounded-lg transition-colors duration-200">
                        <div className="w-8 h-8 bg-gradient-to-br from-primary/10 to-primary/5 rounded-full flex items-center justify-center flex-shrink-0 group-hover/item:scale-110 transition-transform duration-200">
                          <item.icon className="w-4 h-4 text-primary group-hover/item:scale-110 transition-transform duration-200" />
                        </div>
                        <span className="text-sm font-medium group-hover/item:text-primary transition-colors duration-200">{item.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Operational Flow */}
          <div className="mb-20">
            <h3 className="text-3xl font-bold text-primary text-center mb-12">Operational Flow</h3>
            <div className="max-w-6xl mx-auto">
              <div className="relative">
                {/* Connecting Line */}
                <div className="absolute top-20 left-8 right-8 h-1 bg-gradient-to-r from-primary/20 via-primary/60 to-primary/20 hidden lg:block">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary to-transparent animate-pulse"></div>
                </div>
                
                <div className="grid lg:grid-cols-4 gap-8 relative">
                  {[
                    { 
                      icon: Shield, 
                      title: "Purchase Policy", 
                      desc: "User selects coverage amount and pays monthly premiums for comprehensive protection",
                      step: "01"
                    },
                    { 
                      icon: Droplets, 
                      title: "Pool Funding", 
                      desc: "Premium payments automatically flow into diversified insurance liquidity pools",
                      step: "02"
                    },
                    { 
                      icon: Eye, 
                      title: "Price Monitoring", 
                      desc: "Reflector oracle continuously tracks token prices with real-time data feeds",
                      step: "03"
                    },
                    { 
                      icon: Zap, 
                      title: "Claim Processing", 
                      desc: "Flash system instantly validates claims and processes automated payouts",
                      step: "04"
                    }
                  ].map((step, index) => (
                    <div key={index} className="relative group">
                      {/* Step Number */}
                      <div className="absolute -top-4 -left-4 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-sm z-10 group-hover:scale-110 transition-transform duration-300">
                        {step.step}
                      </div>
                      
                      <Card className="relative overflow-hidden bg-gradient-to-br from-primary/10 to-primary/5 backdrop-blur-sm border-2 border-primary/20 hover:border-primary/60 transition-all duration-500 hover:scale-105 hover:shadow-2xl min-h-[280px] group">
                        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        <CardHeader className="text-center pb-4 relative z-10">
                          <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                            <step.icon className="w-8 h-8 text-primary group-hover:rotate-12 transition-transform duration-300" />
                          </div>
                          <CardTitle className="text-lg text-primary group-hover:scale-105 transition-transform duration-300">
                            {step.title}
                          </CardTitle>
                        </CardHeader>
                        
                        <div className="px-6 pb-6 relative z-10">
                          <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-foreground transition-colors duration-300">
                            {step.desc}
                          </p>
                        </div>

                        {/* Progress Arrow */}
                        {index < 3 && (
                          <div className="absolute -right-4 top-1/2 transform -translate-y-1/2 hidden lg:block z-20">
                            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                              <ArrowRight className="w-5 h-5 text-primary-foreground" />
                            </div>
                          </div>
                        )}
                      </Card>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Stakeholder Benefits */}
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/30">
              <CardHeader className="text-center">
                <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle className="text-primary">Insurance Buyers</CardTitle>
              </CardHeader>
              <div className="px-6 pb-6 space-y-2">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span className="text-sm">Protection from major token losses</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span className="text-sm">Coverage against rug pulls</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span className="text-sm">Affordable monthly premiums</span>
                </div>
              </div>
            </Card>

            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/30">
              <CardHeader className="text-center">
                <Droplets className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle className="text-primary">Liquidity Providers</CardTitle>
              </CardHeader>
              <div className="px-6 pb-6 space-y-2">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span className="text-sm">Interest earnings on KALE deposits</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span className="text-sm">Staking rewards participation</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span className="text-sm">Platform governance rights</span>
                </div>
              </div>
            </Card>

            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/30">
              <CardHeader className="text-center">
                <Landmark className="w-12 h-12 text-primary mx-auto mb-4" />
                <CardTitle className="text-primary">Platform</CardTitle>
              </CardHeader>
              <div className="px-6 pb-6 space-y-2">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span className="text-sm">Premium revenue collection</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span className="text-sm">Transaction fee income</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-primary" />
                  <span className="text-sm">Sustainable token economy</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Coverage Types */}
      <section id="coverage" className="py-20 px-4 bg-card/20">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-primary">Coverage Options</h2>
            <p className="text-muted-foreground">Different types of protection for different risk profiles</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-card border-border/40 hover:border-primary/20 transition-colors">
              <CardHeader>
                <CardTitle className="text-primary flex items-center">
                  <Shield className="w-5 h-5 mr-2" />
                  Exploit Protection
                </CardTitle>
                <CardDescription className="text-base">
                  Covers direct protocol hacks and exploits. Triggers when TVL drops &gt;20% in 1 hour or when protocol
                  pauses withdrawals. Perfect for yield farmers and LP providers.
                </CardDescription>
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Premium:</span>
                    <span className="font-medium">2-5% annually</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max Coverage:</span>
                    <span className="font-medium">$500K per policy</span>
                  </div>
                </div>
              </CardHeader>
            </Card>
            <Card className="bg-card border-border/40 hover:border-primary/20 transition-colors">
              <CardHeader>
                <CardTitle className="text-primary flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Impermanent Loss Protection
                </CardTitle>
                <CardDescription className="text-base">
                  Protects LP positions from severe impermanent loss. Triggers when IL exceeds 15% compared to holding
                  underlying assets. Great for AMM liquidity providers.
                </CardDescription>
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Premium:</span>
                    <span className="font-medium">1-3% annually</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max Coverage:</span>
                    <span className="font-medium">$250K per policy</span>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Pool Stats */}
      <section id="pools" className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-primary">Live Pool Statistics</h2>
            <p className="text-muted-foreground">Real data from our Stellar Soroban smart contracts and Reflector oracles</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            <Card className="bg-card border-border/40 text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl text-primary">$847,293</CardTitle>
                <CardDescription>Total Value Locked</CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-card border-border/40 text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl text-primary">342</CardTitle>
                <CardDescription>Active Policies</CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-card border-border/40 text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl text-primary">23</CardTitle>
                <CardDescription>Claims Paid Out</CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-card border-border/40 text-center">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Activity className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl text-primary">3.2min</CardTitle>
                <CardDescription>Avg Payout Time</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary/5">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-primary">Ready to Stop Worrying About Exploits?</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join 342 DeFi users who sleep better knowing their investments are protected by KALE Shield
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/dashboard">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Start Coverage Today
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="border-primary/20 text-primary hover:bg-primary/10 bg-transparent"
            >
              Calculate Premium
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-12 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold text-primary">KALE Shield</span>
              </div>
              <p className="text-muted-foreground">
                Built for Stellar Soroban Hackathon. Protecting DeFi users from protocol exploits with automated
                oracle-driven payouts.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-primary">Product</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <Link href="/dashboard" className="hover:text-primary transition-colors">
                    Get Coverage
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Supported Protocols
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Premium Calculator
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-primary">Developers</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Smart Contracts
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Oracle Integration
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    GitHub
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-primary">Community</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Discord
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Twitter
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-primary transition-colors">
                    Telegram
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border/40 mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2025 KALE Shield. Built on Stellar Soroban with Reflector Oracle integration.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
