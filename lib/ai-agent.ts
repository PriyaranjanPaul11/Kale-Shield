import { PolicyData, PoolStats } from './contract-service'

export interface MarketData {
  symbol: string
  currentPrice: number
  priceHistory: PricePoint[]
  volatility: number
  volume24h: number
  marketCap?: number
}

export interface PricePoint {
  timestamp: number
  price: number
  volume?: number
}

export interface RiskMetrics {
  policyId: string
  riskScore: number // 0-100 (100 = highest risk)
  claimProbability: number // 0-1
  timeToExpiry: number // days
  volatilityRisk: number // 0-1
  marketTrendRisk: number // 0-1
  liquidityRisk: number // 0-1
  recommendation: 'MONITOR' | 'URGENT' | 'CAUTION' | 'STABLE'
  reasoning: string[]
}

export interface PredictionResult {
  symbol: string
  currentPrice: number
  predictedPrice24h: number
  predictedPrice7d: number
  confidence: number // 0-1
  trend: 'BULLISH' | 'BEARISH' | 'NEUTRAL'
  volatilityForecast: number
  keyFactors: string[]
}

export interface PoolHealthMetrics {
  liquidityRatio: number // available liquidity / total coverage
  utilizationRate: number
  riskDiversification: number
  averageRiskScore: number
  recommendedActions: string[]
  healthStatus: 'HEALTHY' | 'MODERATE' | 'CRITICAL'
}

export interface AIAgentConfig {
  /** Enable verbose logging */
  verbose?: boolean
  /** Risk threshold for urgent alerts (0-100) */
  urgentRiskThreshold?: number
  /** Confidence threshold for predictions (0-1) */
  predictionConfidenceThreshold?: number
  /** Enable predictive analytics */
  enablePredictions?: boolean
  /** Enable risk analytics */
  enableRiskAnalysis?: boolean
}

export class AIInsuranceAgent {
  private config: Required<AIAgentConfig>
  private marketDataCache: Map<string, MarketData> = new Map()
  private riskAnalysisCache: Map<string, RiskMetrics> = new Map()
  
  constructor(config: AIAgentConfig = {}) {
    this.config = {
      verbose: config.verbose || false,
      urgentRiskThreshold: config.urgentRiskThreshold || 80,
      predictionConfidenceThreshold: config.predictionConfidenceThreshold || 0.7,
      enablePredictions: config.enablePredictions !== false,
      enableRiskAnalysis: config.enableRiskAnalysis !== false
    }
  }

  /**
   * Analyze a batch of policies and return risk assessments
   */
  async analyzePolicies(policies: PolicyData[], marketData: MarketData[]): Promise<RiskMetrics[]> {
    this.log('Starting AI analysis for policies...')
    
    if (!this.config.enableRiskAnalysis) {
      this.log('Risk analysis disabled, skipping...')
      return []
    }

    // Update market data cache
    for (const data of marketData) {
      this.marketDataCache.set(data.symbol, data)
    }

    const riskMetrics: RiskMetrics[] = []
    
    for (const policy of policies) {
      try {
        const risk = await this.analyzePolicy(policy)
        riskMetrics.push(risk)
        this.riskAnalysisCache.set(policy.id, risk)
      } catch (error) {
        this.log(`Failed to analyze policy ${policy.id}: ${error}`, 'error')
      }
    }

    // Sort by risk score (highest first)
    riskMetrics.sort((a, b) => b.riskScore - a.riskScore)

    this.log(`Analyzed ${riskMetrics.length} policies. High risk policies: ${riskMetrics.filter(r => r.riskScore > this.config.urgentRiskThreshold).length}`)

    return riskMetrics
  }

  /**
   * Analyze a single policy for risk
   */
  private async analyzePolicy(policy: PolicyData): Promise<RiskMetrics> {
    const marketData = this.marketDataCache.get(policy.assetSymbol)
    if (!marketData) {
      throw new Error(`No market data available for ${policy.assetSymbol}`)
    }

    const currentPrice = marketData.currentPrice
    const strikePrice = parseFloat(policy.strikePrice)
    const timeToExpiry = this.calculateTimeToExpiry(policy.expirationDate)
    
    // Calculate various risk factors
    const priceProximityRisk = this.calculatePriceProximityRisk(currentPrice, strikePrice)
    const volatilityRisk = this.calculateVolatilityRisk(marketData.volatility, timeToExpiry)
    const marketTrendRisk = this.calculateMarketTrendRisk(marketData.priceHistory)
    const liquidityRisk = this.calculateLiquidityRisk(marketData.volume24h, parseFloat(policy.coverageAmount))
    
    // Composite risk score (weighted average)
    const riskScore = Math.round(
      priceProximityRisk * 0.4 +
      volatilityRisk * 100 * 0.3 +
      marketTrendRisk * 100 * 0.2 +
      liquidityRisk * 100 * 0.1
    )

    // Calculate claim probability using statistical model
    const claimProbability = this.calculateClaimProbability(
      currentPrice,
      strikePrice,
      marketData.volatility,
      timeToExpiry
    )

    // Determine recommendation
    const recommendation = this.getRecommendation(riskScore, claimProbability, timeToExpiry)
    
    // Generate reasoning
    const reasoning = this.generateRiskReasoning(
      riskScore,
      priceProximityRisk,
      volatilityRisk,
      marketTrendRisk,
      liquidityRisk,
      timeToExpiry
    )

    return {
      policyId: policy.id,
      riskScore,
      claimProbability,
      timeToExpiry,
      volatilityRisk,
      marketTrendRisk,
      liquidityRisk,
      recommendation,
      reasoning
    }
  }

  /**
   * Generate price predictions for assets
   */
  async generatePredictions(marketData: MarketData[]): Promise<PredictionResult[]> {
    this.log('Generating AI price predictions...')
    
    if (!this.config.enablePredictions) {
      this.log('Predictions disabled, skipping...')
      return []
    }

    const predictions: PredictionResult[] = []

    for (const data of marketData) {
      try {
        const prediction = await this.predictAssetPrice(data)
        if (prediction.confidence >= this.config.predictionConfidenceThreshold) {
          predictions.push(prediction)
        } else {
          this.log(`Low confidence prediction for ${data.symbol} (${prediction.confidence}), skipping`)
        }
      } catch (error) {
        this.log(`Failed to generate prediction for ${data.symbol}: ${error}`, 'error')
      }
    }

    return predictions
  }

  /**
   * Predict price for a single asset
   */
  private async predictAssetPrice(marketData: MarketData): Promise<PredictionResult> {
    const { symbol, currentPrice, priceHistory, volatility } = marketData
    
    // Simple trend analysis (in production, use more sophisticated models)
    const recentPrices = priceHistory.slice(-24) // Last 24 hours
    const mediumTermPrices = priceHistory.slice(-168) // Last 7 days
    
    // Calculate moving averages
    const shortMA = this.calculateMovingAverage(recentPrices.map(p => p.price))
    const longMA = this.calculateMovingAverage(mediumTermPrices.map(p => p.price))
    
    // Trend analysis
    const trend = shortMA > longMA * 1.02 ? 'BULLISH' : 
                  shortMA < longMA * 0.98 ? 'BEARISH' : 'NEUTRAL'
    
    // Price momentum
    const momentum = recentPrices.length > 0 ? 
      (currentPrice - recentPrices[0].price) / recentPrices[0].price : 0
    
    // Volatility-adjusted predictions
    const volatilityFactor = Math.min(volatility / 100, 0.5) // Cap at 50%
    
    // 24h prediction
    const predicted24h = currentPrice * (1 + momentum * 0.3 + (trend === 'BULLISH' ? 0.02 : trend === 'BEARISH' ? -0.02 : 0))
    
    // 7d prediction (less certain)
    const predicted7d = predicted24h * (1 + momentum * 0.5 + (trend === 'BULLISH' ? 0.05 : trend === 'BEARISH' ? -0.05 : 0))
    
    // Confidence calculation
    const confidence = Math.max(0.3, 0.9 - volatilityFactor * 1.5)
    
    // Key factors
    const keyFactors = this.identifyKeyFactors(trend, volatility, momentum)

    return {
      symbol,
      currentPrice,
      predictedPrice24h: predicted24h,
      predictedPrice7d: predicted7d,
      confidence,
      trend,
      volatilityForecast: volatility,
      keyFactors
    }
  }

  /**
   * Analyze overall pool health
   */
  analyzePoolHealth(poolStats: PoolStats, riskMetrics: RiskMetrics[]): PoolHealthMetrics {
    this.log('Analyzing pool health...')
    
    const totalCoverage = parseFloat(poolStats.totalCoverage)
    const poolBalance = parseFloat(poolStats.poolBalance)
    const utilizationRate = parseFloat(poolStats.utilizationRate)
    
    // Calculate liquidity ratio
    const liquidityRatio = totalCoverage > 0 ? poolBalance / totalCoverage : 1
    
    // Calculate average risk score
    const averageRiskScore = riskMetrics.length > 0 ?
      riskMetrics.reduce((sum, r) => sum + r.riskScore, 0) / riskMetrics.length : 0
    
    // Calculate risk diversification (lower is better)
    const riskDiversification = this.calculateRiskDiversification(riskMetrics)
    
    // Determine health status
    const healthStatus = this.determinePoolHealthStatus(
      liquidityRatio,
      utilizationRate,
      averageRiskScore,
      riskDiversification
    )
    
    // Generate recommendations
    const recommendedActions = this.generatePoolRecommendations(
      liquidityRatio,
      utilizationRate,
      averageRiskScore,
      riskDiversification,
      riskMetrics
    )

    return {
      liquidityRatio,
      utilizationRate,
      riskDiversification,
      averageRiskScore,
      recommendedActions,
      healthStatus
    }
  }

  // Helper methods
  private calculateTimeToExpiry(expirationDate: string): number {
    const expiry = new Date(expirationDate)
    const now = new Date()
    return Math.max(0, Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
  }

  private calculatePriceProximityRisk(currentPrice: number, strikePrice: number): number {
    const ratio = currentPrice / strikePrice
    if (ratio <= 0.95) return 100 // Very high risk
    if (ratio <= 0.98) return 80  // High risk
    if (ratio <= 1.02) return 60  // Moderate risk
    if (ratio <= 1.05) return 40  // Low risk
    return 20 // Very low risk
  }

  private calculateVolatilityRisk(volatility: number, timeToExpiry: number): number {
    // Higher volatility and longer time = higher risk
    const timeMultiplier = Math.min(timeToExpiry / 30, 2) // Cap at 2x for 30+ days
    return Math.min(1, (volatility / 100) * timeMultiplier)
  }

  private calculateMarketTrendRisk(priceHistory: PricePoint[]): number {
    if (priceHistory.length < 2) return 0.5
    
    const recent = priceHistory.slice(-24)
    const trend = recent.length > 1 ? 
      (recent[recent.length - 1].price - recent[0].price) / recent[0].price : 0
    
    // Negative trend increases risk
    return Math.max(0, Math.min(1, 0.5 - trend))
  }

  private calculateLiquidityRisk(volume24h: number, coverageAmount: number): number {
    if (volume24h === 0) return 1
    const liquidityRatio = coverageAmount / volume24h
    return Math.min(1, liquidityRatio / 0.1) // Risk increases if coverage > 10% of daily volume
  }

  private calculateClaimProbability(
    currentPrice: number,
    strikePrice: number,
    volatility: number,
    timeToExpiry: number
  ): number {
    // Simplified Black-Scholes-inspired probability calculation
    const s = currentPrice / strikePrice
    const t = timeToExpiry / 365
    const vol = volatility / 100
    
    if (s <= 1) return Math.min(0.95, 0.5 + (1 - s) * 2)
    
    // Use normal distribution approximation
    const d = Math.log(s) / (vol * Math.sqrt(t))
    return Math.max(0.05, 0.5 - d * 0.2)
  }

  private getRecommendation(
    riskScore: number,
    claimProbability: number,
    timeToExpiry: number
  ): 'MONITOR' | 'URGENT' | 'CAUTION' | 'STABLE' {
    if (riskScore >= 90 || claimProbability >= 0.8) return 'URGENT'
    if (riskScore >= 70 || claimProbability >= 0.6) return 'CAUTION'
    if (riskScore >= 40 || claimProbability >= 0.3 || timeToExpiry <= 7) return 'MONITOR'
    return 'STABLE'
  }

  private generateRiskReasoning(
    riskScore: number,
    priceProximityRisk: number,
    volatilityRisk: number,
    marketTrendRisk: number,
    liquidityRisk: number,
    timeToExpiry: number
  ): string[] {
    const reasoning: string[] = []
    
    if (priceProximityRisk >= 80) {
      reasoning.push('Current price is very close to strike price')
    }
    if (volatilityRisk >= 0.7) {
      reasoning.push('High market volatility increases payout risk')
    }
    if (marketTrendRisk >= 0.7) {
      reasoning.push('Negative market trend detected')
    }
    if (liquidityRisk >= 0.7) {
      reasoning.push('Coverage amount is high relative to market liquidity')
    }
    if (timeToExpiry <= 7) {
      reasoning.push('Policy expiring soon - immediate attention required')
    }
    if (riskScore < 30) {
      reasoning.push('Low risk profile - current market conditions favor stability')
    }
    
    return reasoning
  }

  private calculateMovingAverage(prices: number[]): number {
    return prices.reduce((sum, price) => sum + price, 0) / prices.length
  }

  private identifyKeyFactors(trend: string, volatility: number, momentum: number): string[] {
    const factors: string[] = []
    
    if (Math.abs(momentum) > 0.05) {
      factors.push(`Strong ${momentum > 0 ? 'upward' : 'downward'} momentum`)
    }
    if (volatility > 30) {
      factors.push('High volatility environment')
    }
    if (trend !== 'NEUTRAL') {
      factors.push(`${trend.toLowerCase()} market trend`)
    }
    
    return factors
  }

  private calculateRiskDiversification(riskMetrics: RiskMetrics[]): number {
    if (riskMetrics.length === 0) return 0
    
    // Calculate standard deviation of risk scores
    const avgRisk = riskMetrics.reduce((sum, r) => sum + r.riskScore, 0) / riskMetrics.length
    const variance = riskMetrics.reduce((sum, r) => sum + Math.pow(r.riskScore - avgRisk, 2), 0) / riskMetrics.length
    
    return Math.sqrt(variance) / 100 // Normalize to 0-1
  }

  private determinePoolHealthStatus(
    liquidityRatio: number,
    utilizationRate: number,
    averageRiskScore: number,
    riskDiversification: number
  ): 'HEALTHY' | 'MODERATE' | 'CRITICAL' {
    const criticalFactors = [
      liquidityRatio < 0.2,  // Less than 20% liquidity
      utilizationRate > 0.8, // More than 80% utilization
      averageRiskScore > 70, // High average risk
      riskDiversification < 0.1 // Poor diversification
    ].filter(Boolean).length

    if (criticalFactors >= 2) return 'CRITICAL'
    if (criticalFactors >= 1) return 'MODERATE'
    return 'HEALTHY'
  }

  private generatePoolRecommendations(
    liquidityRatio: number,
    utilizationRate: number,
    averageRiskScore: number,
    riskDiversification: number,
    riskMetrics: RiskMetrics[]
  ): string[] {
    const recommendations: string[] = []
    
    if (liquidityRatio < 0.3) {
      recommendations.push('Increase pool liquidity to handle potential claims')
    }
    if (utilizationRate > 0.7) {
      recommendations.push('Consider reducing new policy issuance or increasing premiums')
    }
    if (averageRiskScore > 60) {
      recommendations.push('Review and potentially close high-risk policies')
    }
    if (riskDiversification < 0.2) {
      recommendations.push('Improve risk diversification across different assets and timeframes')
    }
    
    const urgentPolicies = riskMetrics.filter(r => r.recommendation === 'URGENT').length
    if (urgentPolicies > 0) {
      recommendations.push(`Immediate attention required for ${urgentPolicies} high-risk policies`)
    }
    
    return recommendations
  }

  private log(message: string, level: 'info' | 'error' | 'debug' = 'info'): void {
    if (level === 'debug' && !this.config.verbose) {
      return
    }

    const timestamp = new Date().toISOString()
    const prefix = `[${timestamp}] [AI-AGENT] [${level.toUpperCase()}]`
    
    switch (level) {
      case 'error':
        console.error(`${prefix} ${message}`)
        break
      case 'debug':
        console.debug(`${prefix} ${message}`)
        break
      default:
        console.log(`${prefix} ${message}`)
    }
  }
}
