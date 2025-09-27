import { PolicyRelayer, RelayerConfig } from './relayer'
import { AIInsuranceAgent, MarketData, RiskMetrics } from './ai-agent'
import { ContractService, PolicyData } from './contract-service'

export interface IntegratedSystemConfig {
  relayer: RelayerConfig
  aiAgent: {
    verbose?: boolean
    urgentRiskThreshold?: number
    predictionConfidenceThreshold?: number
  }
  contractService?: {
    rpcUrl?: string
    networkPassphrase?: string
    contractId?: string
  }
}

export interface SystemAlert {
  type: 'URGENT_PAYOUT' | 'HIGH_RISK' | 'POOL_HEALTH' | 'PREDICTION'
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  message: string
  policyId?: string
  data?: any
  timestamp: Date
}

/**
 * Integrated system that combines the relayer, AI agent, and contract service
 * for intelligent monitoring and automated decision making
 */
export class IntelligentInsuranceSystem {
  private relayer: PolicyRelayer
  private aiAgent: AIInsuranceAgent
  private contractService: ContractService
  private isRunning = false
  private alerts: SystemAlert[] = []
  private aiAnalysisInterval: NodeJS.Timeout | null = null
  private config: IntegratedSystemConfig

  constructor(config: IntegratedSystemConfig) {
    this.config = config
    this.relayer = new PolicyRelayer(config.relayer)
    this.aiAgent = new AIInsuranceAgent(config.aiAgent)
    this.contractService = new ContractService(config.contractService)
  }

  /**
   * Start the integrated system
   */
  async start(): Promise<void> {
    this.log('🚀 Starting Intelligent Insurance System...')
    
    try {
      // Start the relayer
      await this.relayer.start()
      
      // Set up AI analysis interval (every 5 minutes)
      this.aiAnalysisInterval = setInterval(() => {
        this.runAIAnalysis().catch(error => {
          this.log(`AI analysis failed: ${error}`, 'error')
        })
      }, 5 * 60 * 1000)
      
      // Run initial AI analysis
      await this.runAIAnalysis()
      
      this.isRunning = true
      this.log('✅ Intelligent Insurance System started successfully')
      
    } catch (error) {
      this.log(`Failed to start system: ${error}`, 'error')
      throw error
    }
  }

  /**
   * Stop the integrated system
   */
  stop(): void {
    this.log('🛑 Stopping Intelligent Insurance System...')
    
    this.relayer.stop()
    
    if (this.aiAnalysisInterval) {
      clearInterval(this.aiAnalysisInterval)
      this.aiAnalysisInterval = null
    }
    
    this.isRunning = false
    this.log('✅ System stopped successfully')
  }

  /**
   * Get system status and statistics
   */
  getSystemStatus() {
    const relayerStats = this.relayer.getStats()
    
    return {
      isRunning: this.isRunning,
      relayer: relayerStats,
      alerts: {
        total: this.alerts.length,
        critical: this.alerts.filter(a => a.severity === 'CRITICAL').length,
        high: this.alerts.filter(a => a.severity === 'HIGH').length,
        recent: this.alerts.slice(-10) // Last 10 alerts
      },
      uptime: relayerStats.uptime
    }
  }

  /**
   * Get all alerts with optional filtering
   */
  getAlerts(severity?: SystemAlert['severity'], type?: SystemAlert['type']): SystemAlert[] {
    let filtered = this.alerts
    
    if (severity) {
      filtered = filtered.filter(alert => alert.severity === severity)
    }
    
    if (type) {
      filtered = filtered.filter(alert => alert.type === type)
    }
    
    return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }

  /**
   * Run comprehensive AI analysis on the current system state
   */
  private async runAIAnalysis(): Promise<void> {
    this.log('🧠 Running AI analysis...')
    
    try {
      // Get current pool stats
      const poolStats = await this.contractService.getPoolStats()
      
      // Mock getting active policies (in production, get from contract)
      const policies = await this.getMockActivePolicies()
      
      // Mock getting market data (in production, get from oracle/API)
      const marketData = await this.getMockMarketData()
      
      // Run AI risk analysis
      const riskMetrics = await this.aiAgent.analyzePolicies(policies, marketData)
      
      // Generate predictions
      const predictions = await this.aiAgent.generatePredictions(marketData)
      
      // Analyze pool health
      const poolHealth = this.aiAgent.analyzePoolHealth(poolStats, riskMetrics)
      
      // Process results and generate alerts
      await this.processAIResults(riskMetrics, predictions, poolHealth)
      
      this.log(`AI analysis complete. Processed ${policies.length} policies, generated ${this.alerts.length} total alerts`)
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      this.log(`AI analysis failed: ${errorMessage}`, 'error')
      this.addAlert('PREDICTION', 'HIGH', 'AI analysis system encountered an error', undefined, { error: errorMessage })
    }
  }

  /**
   * Process AI analysis results and generate appropriate alerts
   */
  private async processAIResults(
    riskMetrics: RiskMetrics[],
    predictions: any[],
    poolHealth: any
  ): Promise<void> {
    // Check for urgent policies
    const urgentPolicies = riskMetrics.filter(r => r.recommendation === 'URGENT')
    for (const policy of urgentPolicies) {
      this.addAlert(
        'URGENT_PAYOUT',
        'CRITICAL',
        `Policy ${policy.policyId} requires immediate attention - ${policy.riskScore}/100 risk score`,
        policy.policyId,
        policy
      )
      
      // Trigger immediate check for this policy
      try {
        await this.contractService.checkAndPayout(policy.policyId)
        this.log(`Triggered payout check for urgent policy ${policy.policyId}`)
      } catch (error) {
        this.log(`Failed to check payout for policy ${policy.policyId}: ${error}`, 'error')
      }
    }

    // Check for high-risk policies
    const highRiskPolicies = riskMetrics.filter(r => r.recommendation === 'CAUTION')
    for (const policy of highRiskPolicies) {
      this.addAlert(
        'HIGH_RISK',
        'HIGH',
        `Policy ${policy.policyId} is high risk - monitor closely`,
        policy.policyId,
        policy
      )
    }

    // Check pool health
    if (poolHealth.healthStatus === 'CRITICAL') {
      this.addAlert(
        'POOL_HEALTH',
        'CRITICAL',
        'Pool health is critical - immediate action required',
        undefined,
        {
          liquidityRatio: poolHealth.liquidityRatio,
          recommendations: poolHealth.recommendedActions
        }
      )
    } else if (poolHealth.healthStatus === 'MODERATE') {
      this.addAlert(
        'POOL_HEALTH',
        'MEDIUM',
        'Pool health is moderate - monitor closely',
        undefined,
        poolHealth
      )
    }

    // Process predictions for significant price movements
    for (const prediction of predictions) {
      const change24h = ((prediction.predictedPrice24h - prediction.currentPrice) / prediction.currentPrice) * 100
      
      if (Math.abs(change24h) > 10 && prediction.confidence > 0.7) {
        this.addAlert(
          'PREDICTION',
          change24h > 0 ? 'MEDIUM' : 'HIGH',
          `Significant ${prediction.trend.toLowerCase()} movement predicted for ${prediction.symbol}: ${change24h.toFixed(1)}% in 24h`,
          undefined,
          prediction
        )
      }
    }
  }

  /**
   * Add an alert to the system
   */
  private addAlert(
    type: SystemAlert['type'],
    severity: SystemAlert['severity'],
    message: string,
    policyId?: string,
    data?: any
  ): void {
    const alert: SystemAlert = {
      type,
      severity,
      message,
      policyId,
      data,
      timestamp: new Date()
    }
    
    this.alerts.push(alert)
    
    // Keep only last 1000 alerts to prevent memory issues
    if (this.alerts.length > 1000) {
      this.alerts = this.alerts.slice(-1000)
    }
    
    this.log(`🚨 ${severity} ALERT [${type}]: ${message}`, severity === 'CRITICAL' ? 'error' : 'info')
  }

  /**
   * Mock function to get active policies (replace with real contract call)
   */
  private async getMockActivePolicies(): Promise<PolicyData[]> {
    // In production, this would call the contract to get all active policies
    // For now, return mock data
    const now = new Date()
    
    return [
      {
        id: '1',
        active: true,
        assetSymbol: 'BTC',
        buyer: 'GABC123...XYZ',
        canceled: false,
        coverageAmount: '50000',
        gracePeriodEnd: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        lastPaymentTimestamp: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        monthlyPremium: '500',
        monthsActive: 3,
        nextPaymentDue: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        strikePrice: '42000',
        totalPremiumsPaid: '1500',
        status: 'Active',
        expirationDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString()
      }
      // Add more mock policies as needed
    ]
  }

  /**
   * Mock function to get market data (replace with real oracle/API calls)
   */
  private async getMockMarketData(): Promise<MarketData[]> {
    // In production, this would call external APIs or oracles
    // For now, return mock data
    return [
      {
        symbol: 'BTC',
        currentPrice: 43500 + (Math.random() - 0.5) * 2000, // Add some variation
        priceHistory: [], // Would be populated with real data
        volatility: 25.5,
        volume24h: 28000000000,
        marketCap: 850000000000
      }
      // Add more mock market data as needed
    ]
  }

  /**
   * Logging utility
   */
  private log(message: string, level: 'info' | 'error' | 'debug' = 'info'): void {
    const timestamp = new Date().toISOString()
    const prefix = `[${timestamp}] [INTELLIGENT-SYSTEM] [${level.toUpperCase()}]`
    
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

// Example usage
export async function startIntelligentSystem(): Promise<IntelligentInsuranceSystem> {
  const config: IntegratedSystemConfig = {
    relayer: {
      relayerSecretKey: process.env.RELAYER_SECRET_KEY || 'SXXXXXXXXX',
      checkInterval: 60000, // 1 minute
      verbose: true,
      maxPoliciesPerBatch: 10
    },
    aiAgent: {
      verbose: true,
      urgentRiskThreshold: 80,
      predictionConfidenceThreshold: 0.7
    },
    contractService: {
      rpcUrl: process.env.RPC_URL,
      networkPassphrase: process.env.NETWORK_PASSPHRASE,
      contractId: process.env.CONTRACT_ID
    }
  }

  const system = new IntelligentInsuranceSystem(config)
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\nReceived SIGINT, shutting down system gracefully...')
    system.stop()
    process.exit(0)
  })

  process.on('SIGTERM', () => {
    console.log('\nReceived SIGTERM, shutting down system gracefully...')
    system.stop()
    process.exit(0)
  })

  await system.start()
  return system
}

// CLI runner
if (require.main === module) {
  startIntelligentSystem().catch(error => {
    console.error('Failed to start intelligent system:', error)
    process.exit(1)
  })
}
