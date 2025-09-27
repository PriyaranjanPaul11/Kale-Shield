import { ContractService } from './contract-service'
import { StellarWalletsKit } from '@creit.tech/stellar-wallets-kit'

export interface RelayerConfig {
  /** Interval in milliseconds between policy checks (default: 60000 = 1 minute) */
  checkInterval?: number
  /** Whether to enable verbose logging */
  verbose?: boolean
  /** Maximum number of policies to check per batch */
  maxPoliciesPerBatch?: number
  /** Relayer account secret key for signing transactions */
  relayerSecretKey: string
  /** Contract service configuration */
  contractConfig?: {
    rpcUrl?: string
    networkPassphrase?: string
    contractId?: string
  }
}

export interface RelayerStats {
  totalChecks: number
  successfulPayouts: number
  failedPayouts: number
  policiesMonitored: number
  lastCheckTime: Date
  uptime: number
}

export class PolicyRelayer {
  private contractService: ContractService
  private config: Required<RelayerConfig>
  private isRunning = false
  private intervalId: NodeJS.Timeout | null = null
  private stats: RelayerStats
  private startTime: Date

  constructor(config: RelayerConfig) {
    this.config = {
      checkInterval: config.checkInterval || 60000, // 1 minute default
      verbose: config.verbose || false,
      maxPoliciesPerBatch: config.maxPoliciesPerBatch || 50,
      relayerSecretKey: config.relayerSecretKey,
      contractConfig: config.contractConfig || {}
    }

    this.contractService = new ContractService(this.config.contractConfig)
    this.startTime = new Date()
    this.stats = {
      totalChecks: 0,
      successfulPayouts: 0,
      failedPayouts: 0,
      policiesMonitored: 0,
      lastCheckTime: new Date(),
      uptime: 0
    }
  }

  /**
   * Start the relayer monitoring loop
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      this.log('Relayer is already running')
      return
    }

    this.log('Starting Kale Shield Policy Relayer...')
    
    try {
      // Initialize wallet kit with relayer secret key for signing
      await this.initializeWallet()
      
      this.isRunning = true
      this.startTime = new Date()
      
      // Run initial check
      await this.checkAllPolicies()
      
      // Set up interval for continuous monitoring
      this.intervalId = setInterval(async () => {
        try {
          await this.checkAllPolicies()
        } catch (error) {
          this.log(`Error in monitoring loop: ${error}`, 'error')
        }
      }, this.config.checkInterval)

      this.log(`Relayer started successfully. Checking policies every ${this.config.checkInterval / 1000} seconds.`)
    } catch (error) {
      this.log(`Failed to start relayer: ${error}`, 'error')
      throw error
    }
  }

  /**
   * Stop the relayer
   */
  stop(): void {
    if (!this.isRunning) {
      this.log('Relayer is not running')
      return
    }

    this.log('Stopping relayer...')
    this.isRunning = false
    
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }

    this.log('Relayer stopped successfully')
  }

  /**
   * Get current relayer statistics
   */
  getStats(): RelayerStats {
    this.stats.uptime = Date.now() - this.startTime.getTime()
    return { ...this.stats }
  }

  /**
   * Initialize wallet for transaction signing
   */
  private async initializeWallet(): Promise<void> {
    try {
      // For a relayer, we'll use the secret key directly rather than wallet kit
      // since this is an automated service, not a user interface
      this.log('Initializing relayer wallet...')
      
      // Validate that we have a proper secret key
      if (!this.config.relayerSecretKey || !this.config.relayerSecretKey.startsWith('S')) {
        throw new Error('Invalid relayer secret key. Must start with "S"')
      }

      this.log('Relayer wallet initialized successfully')
    } catch (error) {
      this.log(`Failed to initialize wallet: ${error}`, 'error')
      throw error
    }
  }

  /**
   * Check all active policies for potential payouts
   */
  private async checkAllPolicies(): Promise<void> {
    const startTime = Date.now()
    this.log('Starting policy check cycle...')

    try {
      // Get pool stats to ensure system is healthy
      const poolStats = await this.contractService.getPoolStats()
      this.log(`Pool status - Balance: ${poolStats.poolBalance} KALE, Active policies: ${poolStats.activePolicyCount}`)

      // For now, we'll check a hardcoded list of policy IDs
      // In a production system, you'd want to maintain a list of active policies
      // or query the contract for all policies
      const policyIdsToCheck = await this.getPolicyIdsToMonitor()
      
      this.stats.policiesMonitored = policyIdsToCheck.length
      this.log(`Monitoring ${policyIdsToCheck.length} policies`)

      let checksPerformed = 0
      let payoutsTriggered = 0
      let errors = 0

      // Process policies in batches
      for (let i = 0; i < policyIdsToCheck.length; i += this.config.maxPoliciesPerBatch) {
        const batch = policyIdsToCheck.slice(i, i + this.config.maxPoliciesPerBatch)
        
        const batchResults = await Promise.allSettled(
          batch.map(policyId => this.checkSinglePolicy(policyId))
        )

        for (const result of batchResults) {
          checksPerformed++
          if (result.status === 'fulfilled') {
            if (result.value) {
              payoutsTriggered++
              this.stats.successfulPayouts++
            }
          } else {
            errors++
            this.stats.failedPayouts++
            this.log(`Policy check failed: ${result.reason}`, 'error')
          }
        }

        // Small delay between batches to avoid overwhelming the network
        if (i + this.config.maxPoliciesPerBatch < policyIdsToCheck.length) {
          await new Promise(resolve => setTimeout(resolve, 100))
        }
      }

      this.stats.totalChecks += checksPerformed
      this.stats.lastCheckTime = new Date()

      const duration = Date.now() - startTime
      this.log(`Check cycle completed in ${duration}ms. Checked: ${checksPerformed}, Payouts: ${payoutsTriggered}, Errors: ${errors}`)

    } catch (error) {
      this.log(`Error in checkAllPolicies: ${error}`, 'error')
    }
  }

  /**
   * Check a single policy for payout eligibility
   */
  private async checkSinglePolicy(policyId: string): Promise<boolean> {
    try {
      this.log(`Checking policy ${policyId}...`, 'debug')
      
      // First, simulate the check to see if a payout would occur
      const simulationResult = await this.contractService.checkAndPayout(policyId)
      
      // The simulation will tell us if a payout would happen
      // For now, we'll just log the result since the actual payout logic
      // would require proper transaction signing setup
      
      this.log(`Policy ${policyId} check result: ${JSON.stringify(simulationResult)}`, 'debug')
      
      // In a real implementation, you would:
      // 1. Check if the simulation indicates a payout should occur
      // 2. If yes, execute the actual transaction with proper signing
      // 3. Handle any errors (insufficient funds, failed transactions, etc.)
      
      return false // Placeholder - would return true if payout was executed
      
    } catch (error) {
      this.log(`Failed to check policy ${policyId}: ${error}`, 'error')
      throw error
    }
  }

  /**
   * Get list of policy IDs that should be monitored
   * In a production system, this would query the contract or maintain a database
   */
  private async getPolicyIdsToMonitor(): Promise<string[]> {
    // For now, return a hardcoded list
    // In production, you'd want to:
    // 1. Query the contract for all active policies
    // 2. Maintain a database of policies to monitor
    // 3. Filter for policies that are close to their strike price
    
    return ['1', '2', '3', '4', '5'] // Placeholder policy IDs
  }

  /**
   * Logging utility
   */
  private log(message: string, level: 'info' | 'error' | 'debug' = 'info'): void {
    if (level === 'debug' && !this.config.verbose) {
      return
    }

    const timestamp = new Date().toISOString()
    const prefix = `[${timestamp}] [RELAYER] [${level.toUpperCase()}]`
    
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

// Example usage and startup script
export async function startRelayer(config: RelayerConfig): Promise<PolicyRelayer> {
  const relayer = new PolicyRelayer(config)
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\nReceived SIGINT, shutting down relayer gracefully...')
    relayer.stop()
    process.exit(0)
  })

  process.on('SIGTERM', () => {
    console.log('\nReceived SIGTERM, shutting down relayer gracefully...')
    relayer.stop()
    process.exit(0)
  })

  await relayer.start()
  return relayer
}

// CLI runner if this file is executed directly
if (require.main === module) {
  const config: RelayerConfig = {
    relayerSecretKey: process.env.RELAYER_SECRET_KEY || '',
    checkInterval: parseInt(process.env.CHECK_INTERVAL || '60000'),
    verbose: process.env.VERBOSE === 'true',
    maxPoliciesPerBatch: parseInt(process.env.MAX_POLICIES_PER_BATCH || '50'),
    contractConfig: {
      rpcUrl: process.env.RPC_URL,
      networkPassphrase: process.env.NETWORK_PASSPHRASE,
      contractId: process.env.CONTRACT_ID
    }
  }

  if (!config.relayerSecretKey) {
    console.error('Error: RELAYER_SECRET_KEY environment variable is required')
    process.exit(1)
  }

  startRelayer(config).catch(error => {
    console.error('Failed to start relayer:', error)
    process.exit(1)
  })
}
