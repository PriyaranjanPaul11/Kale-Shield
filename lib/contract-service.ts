import { ethers } from 'ethers';
import { EvmPriceServiceConnection } from '@pythnetwork/pyth-evm-js';
import { InsuranceContractClient } from './bindings/src/index';

export interface ContractServiceConfig {
  rpcUrl: string;
  contractAddress: string;
  pythNetworkUrl: string;
}

export interface PolicyData {
  id: string;
  active: boolean;
  priceId: string;
  buyer: string;
  canceled: boolean;
  coverageAmount: string;
  gracePeriodEnd: string;
  lastPaymentTimestamp: string;
  monthlyPremium: string;
  monthsActive: number;
  nextPaymentDue: string;
  strikePrice: string;
  totalPremiumsPaid: string;
  status: 'Active' | 'Canceled' | 'Expiring Soon' | 'Expired';
  expirationDate: string;
  currentPrice?: string;
}

export interface PoolStats {
  totalCoverage: string
  activePolicyCount: string
  poolBalance: string
  claimsPaid: string
  availableLiquidity: string
  utilizationRate: string
  riskScore: string
  totalShares: string
}

export interface CreatePolicyParams {
  buyer: string
  assetSymbol: string
  strikePrice: string
  coverageAmount: string
  monthlyPremium: string
}

export class ContractService {
  private client: Client
  private walletKit: StellarWalletsKit | null = null

  constructor(config: ContractServiceConfig = {}) {
    console.log('🔄 ContractService: Initializing with config:', config)
    const defaultConfig = {
      rpcUrl: 'https://soroban-testnet.stellar.org',
      networkPassphrase: networks.testnet.networkPassphrase,
      contractId: networks.testnet.contractId,
      ...config
    }

    console.log('📊 ContractService: Final config:', defaultConfig)
    this.client = new Client({
      ...defaultConfig,
      allowHttp: true,
    })
    console.log('✅ ContractService: Client initialized successfully')
  }

  setWalletKit(walletKit: StellarWalletsKit) {
    console.log('🔄 ContractService: Setting wallet kit')
    this.walletKit = walletKit
    console.log('✅ ContractService: Wallet kit set successfully')
  }

  // Get currently connected wallet address from walletKit
  private async getConnectedAddress(): Promise<string> {
    if (!this.walletKit) throw new Error('Wallet not connected')
    const { address } = await this.walletKit.getAddress()
    if (!address) throw new Error('No wallet address available')
    return address
  }

  // Ensure provided address matches the connected wallet
  private async ensureSigner(expected: string): Promise<string> {
    const connected = await this.getConnectedAddress()
    if (connected !== expected) {
      throw new Error(`Signer mismatch: expected ${expected}, connected ${connected}. Please connect the correct wallet.`)
    }
    return connected
  }

  // Set the invoker/signing context on the client to the provided address
  private setInvokerAndSigner(address: string) {
    const clientOpts: any = (this.client as any).options || {}
    clientOpts.publicKey = address
    clientOpts.signTransaction = async (xdr: string) => {
      const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, {
        address,
        networkPassphrase: clientOpts.networkPassphrase || networks.testnet.networkPassphrase,
      })
      return { signedTxXdr }
    }
  }

  // Helper function to convert contract numbers to readable strings
  private formatAmount(amount: bigint | string): string {
    const value = typeof amount === 'string' ? BigInt(amount) : amount
    // 7 decimals for KALE-denominated amounts
    return (Number(value) / 10_000_000).toFixed(2)
  }

  // Helper for oracle prices (14 decimals)
  private formatOracle(amount: bigint | string): string {
    const value = typeof amount === 'string' ? BigInt(amount) : amount
    return (Number(value) / 1e14).toFixed(5)
  }

  // Helper function to convert readable strings to contract numbers
  private parseAmount(amount: string): bigint {
    // Convert to 7 decimal places
    return BigInt(Math.floor(parseFloat(amount) * 10_000_000))
  }

  // Ensure KALE allowance for a spender (insurance contract) from the user
  // NOTE: Token contract bindings are not available in this project yet.
  // This becomes a no-op and logs clear instructions to approve via CLI or future UI.
  private async ensureKaleAllowance(from: string, required: bigint, expirationLedger: number = 500000): Promise<void> {
    try {
      console.warn('⚠️ ensureKaleAllowance: Token bindings not available. Skipping automatic allowance check/approve.')
      console.warn('➡️ Please pre-approve KALE for the insurance contract if you see allowance/transfer_from errors.')
      const spender = (this.client as any).options.contractId as string
      console.warn('Example CLI:')
      console.warn('stellar contract invoke \\')
      console.warn('  --id CAAVU2UQJLMZ3GUZFM56KVNHLPA3ZSSNR4VP2U53YBXFD2GI3QLIVHZZ \\')
      console.warn('  --source-account <your-alias> \\')
      console.warn('  --network testnet \\')
      console.warn('  --instructions 500000 \\')
      console.warn('  -- approve \\')
      console.warn(`    --from "${from}" \\\n    --spender "${spender}" \\\n    --amount ${required.toString()} \\\n    --expiration-ledger ${expirationLedger}`)
    } catch {}
  }

  // Helper function to determine policy status
  private getPolicyStatus(policy: Policy): 'Active' | 'Canceled' | 'Expiring Soon' | 'Expired' {
    if (policy.canceled) return 'Canceled'
    if (!policy.active) return 'Expired'
    
    const now = Math.floor(Date.now() / 1000)
    const nextPaymentDue = Number(policy.next_payment_due)
    const gracePeriodEnd = Number(policy.grace_period_end)
    
    if (now > gracePeriodEnd) return 'Expired'
    if (now > nextPaymentDue) return 'Expiring Soon'
    
    return 'Active'
  }

  // Decode Policy from scvMap (from either error payload or simulate result)
  private decodePolicyFromScvMapContainer(container: any): Policy | null {
    try {
      const map = container?._value
      if (!Array.isArray(map)) return null

      const keyToString = (k: any) => {
        const data = k?._value?.data
        return data ? Buffer.from(data).toString('utf8') : undefined
      }
      const pick = (sym: string) => {
        const entry = map.find((e: any) => keyToString(e?._attributes?.key) === sym)
        return entry?._attributes?.val
      }
      const readSym = (symName: string): string => {
        const v = pick(symName)?._value?.data
        return v ? Buffer.from(v).toString('utf8') : ''
      }
      const readBool = (symName: string): boolean => !!pick(symName)?._value
      const toBig = (x: any): bigint => {
        if (typeof x === 'bigint') return x
        if (typeof x === 'number') return BigInt(x)
        if (typeof x === 'string') {
          const n = Number(x)
          return Number.isFinite(n) ? BigInt(n) : BigInt(0)
        }
        // Support shapes like {low, high}
        if (x && typeof x.low === 'number' && typeof x.high === 'number') {
          return (BigInt(x.high >>> 0) << BigInt(32)) + BigInt(x.low >>> 0)
        }
        return BigInt(0)
      }
      const readU64 = (symName: string): bigint => toBig(pick(symName)?._value)
      const readU128 = (symName: string): bigint => toBig(pick(symName)?._value)
      const readAddr = (symName: string): string => {
        try {
          // Address -> accountId -> ed25519 -> Buffer
          const v = pick(symName)
          const ed = v?._value?.accountId?._value?.ed25519?._value
          const raw = ed?.data
          if (Array.isArray(raw) && raw.length === 32) {
            return StrKey.encodeEd25519PublicKey(Buffer.from(raw))
          }
        } catch {}
        return ''
      }

      const policy: Policy = {
        id: readU64('id'),
        active: readBool('active'),
        asset_symbol: readSym('asset_symbol'),
        buyer: readAddr('buyer'),
        canceled: readBool('canceled'),
        coverage_amount: readU128('coverage_amount'),
        grace_period_end: readU64('grace_period_end'),
        last_payment_timestamp: readU64('last_payment_timestamp'),
        monthly_premium: readU128('monthly_premium'),
        months_active: Number(readU64('months_active')) as any,
        next_payment_due: readU64('next_payment_due'),
        strike_price: readU128('strike_price'),
        total_premiums_paid: readU128('total_premiums_paid'),
        last_claim_timestamp: readU64('last_claim_timestamp'),
        loyalty_rewards_claimed: readU128('loyalty_rewards_claimed'),
        months_since_claim: Number(readU64('months_since_claim')) as any,
      }
      return policy
    } catch {
      return null
    }
  }

  // Parse policy from a decode error (scvMap shown in error.message JSON)
  private tryParsePolicyFromDecodeError(err: any): Policy | null {
    // Direct containers
    const direct = this.decodePolicyFromScvMapContainer(err?.result) || this.decodePolicyFromScvMapContainer(err)
    if (direct) return direct

    // JSON embedded in message
    const msg = typeof err?.message === 'string' ? err.message : undefined
    if (msg) {
      const start = msg.indexOf('{')
      if (start !== -1) {
        try {
          const parsed = JSON.parse(msg.slice(start))
          if (parsed?._arm === 'map') {
            return this.decodePolicyFromScvMapContainer(parsed)
          }
          // Sometimes nested under .result or .value
          if (parsed?.result) {
            const fromResult = this.decodePolicyFromScvMapContainer(parsed.result)
            if (fromResult) return fromResult
          }
          if (parsed?.value) {
            const fromValue = this.decodePolicyFromScvMapContainer(parsed.value)
            if (fromValue) return fromValue
          }
        } catch {}
      }
    }

    // Try scanning known fields on the thrown object
    for (const key of ['result', 'value', '_value', 'data']) {
      try {
        const candidate = (err as any)?.[key]
        const decoded = this.decodePolicyFromScvMapContainer(candidate)
        if (decoded) return decoded
      } catch {}
    }

    return null
  }

  // Dashboard Stats
  async getPoolStats(): Promise<PoolStats> {
    console.log('🔄 ContractService: Starting getPoolStats...')
    try {
      console.log('📡 ContractService: Fetching pool stats from contract...')
      const [totalCoverage, activePolicyCount, poolBalance, claimsPaid, riskScore, totalShares] = await Promise.all([
        this.client.total_coverage(),
        this.client.active_policy_count(),
        this.client.pool_balance(),
        this.client.claims_paid(),
        this.client.get_pool_risk_score(),
        this.client.total_shares(),
      ])

      console.log('🔄 ContractService: Simulating contract calls...')
      const [totalCoverageResult, activePolicyCountResult, poolBalanceResult, claimsPayResult, riskScoreResult, totalSharesResult] = await Promise.all([
        totalCoverage.simulate(),
        activePolicyCount.simulate(),
        poolBalance.simulate(),
        claimsPaid.simulate(),
        riskScore.simulate(),
        totalShares.simulate(),
      ])

      console.log('📊 ContractService: Raw contract results:', {
        totalCoverage: totalCoverageResult.result,
        activePolicyCount: activePolicyCountResult.result,
        poolBalance: poolBalanceResult.result,
        claimsPaid: claimsPayResult.result,
        riskScore: riskScoreResult.result,
        totalShares: totalSharesResult.result,
      })

      const poolBalanceValue = BigInt(poolBalanceResult.result || '0')
      const claimsPaidValue = BigInt(claimsPayResult.result || '0')
      const availableLiquidity = poolBalanceValue - claimsPaidValue

      const utilizationRate = poolBalanceValue > BigInt(0) 
        ? ((claimsPaidValue * BigInt(100)) / poolBalanceValue).toString()
        : '0'

      const stats = {
        totalCoverage: this.formatAmount(totalCoverageResult.result || '0'),
        activePolicyCount: (activePolicyCountResult.result || 0).toString(),
        poolBalance: this.formatAmount(poolBalanceValue),
        claimsPaid: this.formatAmount(claimsPaidValue),
        availableLiquidity: this.formatAmount(availableLiquidity),
        utilizationRate: utilizationRate + '%',
        riskScore: (riskScoreResult.result || '0').toString(),
        totalShares: this.formatAmount(totalSharesResult.result || '0'),
      }

      ;(this as any)._lastStats = stats
      console.log('✅ ContractService: Pool stats formatted:', stats)
      return stats
    } catch (error:any) {
      console.error('❌ ContractService: Error fetching pool stats:', error)
      console.error('❌ ContractService: Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      })
      throw error
    }
  }

  // Compute and store monthly series from on-chain history for a buyer
  async computeMonthlySeriesFor(buyer: string): Promise<void> {
    try {
      // 1) Gather per-policy monthly premium history
      const idsTx = await this.client.get_policies_by_buyer({ buyer })
      const idsSim = await idsTx.simulate()
      const ids: bigint[] = Array.isArray(idsSim.result) ? idsSim.result : []

      const premiumBucket = new Map<string, bigint>() // YYYY-MM -> sum of monthly premiums (u128)
      for (const id of ids) {
        try {
          const histTx = await this.client.get_payment_history({ policy_id: id })
          const histSim = await histTx.simulate()
          const recs: PaymentRecord[] = Array.isArray(histSim.result) ? histSim.result : []
          for (const r of recs) {
            const ts = Number((r as any).timestamp ?? BigInt(0))
            const d = new Date(ts * 1000)
            const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
            const amt = BigInt((r as any).amount ?? BigInt(0))
            premiumBucket.set(key, (premiumBucket.get(key) ?? BigInt(0)) + amt)
          }
        } catch {}
      }

      // 2) (Optional) Claims history if available
      const claimsBucket = new Map<string, bigint>()
      try {
        // If your contract exposes a claim history, plug it here similarly to premiums.
        // Example (pseudo):
        // const claimsTx = await this.client.get_claim_history({ buyer })
        // const claimsSim = await claimsTx.simulate()
        // const items: { amount: bigint, timestamp: bigint }[] = Array.isArray(claimsSim.result) ? claimsSim.result : []
        // for (const it of items) { /* bucket by month like above */ }
      } catch {}

      // 3) Build sorted month keys
      const monthSet = new Set<string>([...premiumBucket.keys(), ...claimsBucket.keys()])
      if (monthSet.size === 0) {
        // At least include current month to avoid empty charts
        monthSet.add(new Date().toISOString().slice(0, 7))
      }
      const months = Array.from(monthSet).sort()

      // 4) Convert buckets to numbers (token units)
      const premiums = months.map((m) => Number(this.formatAmount(premiumBucket.get(m) ?? BigInt(0))))
      const claims = months.map((m) => Number(this.formatAmount(claimsBucket.get(m) ?? BigInt(0))))

      // 5) Anchor pool series to current on-chain pool balance
      let currentPool = 0
      try {
        const lastStats = (this as any)._lastStats || (await this.getPoolStats())
        const raw = (lastStats?.poolBalance ?? '0').toString().replace(/,/g, '')
        currentPool = Number(raw)
      } catch {}

      // Compute cumulative series from start to each month
      const cumPrem: number[] = []
      const cumClaims: number[] = []
      months.forEach((_, i) => {
        cumPrem[i] = (cumPrem[i - 1] ?? 0) + (premiums[i] ?? 0)
        cumClaims[i] = (cumClaims[i - 1] ?? 0) + (claims[i] ?? 0)
      })

      // Base offset so that last point equals currentPool (if available)
      const lastIdx = months.length - 1
      const inferredEnd = (cumPrem[lastIdx] ?? 0) - (cumClaims[lastIdx] ?? 0)
      const baseOffset = currentPool ? (currentPool - inferredEnd) : 0

      const pool = months.map((_, i) => Math.max(0, baseOffset + (cumPrem[i] - cumClaims[i])))
      const util = months.map((_, i) => (pool[i] > 0 ? Math.round(((claims[i] ?? 0) * 100) / pool[i]) : 0))

      ;(this as any)._monthlySeries = { months, premiums, claims, pool, util }
    } catch (e) {
      // ignore
    }
  }

  // Return stored monthly series or fallback to snapshot
  getMonthlySeries(): { months: string[]; premiums: number[]; claims: number[]; pool: number[]; util: number[] } {
    const stored = (this as any)._monthlySeries
    if (stored && stored.months && stored.months.length) return stored
    const months = [new Date().toISOString().slice(0,7)]
    const pool = [Number((this as any)._lastStats?.poolBalance?.replace(/,/g,'') || 0)]
    const claims = [Number((this as any)._lastStats?.claimsPaid?.replace(/,/g,'') || 0)]
    const premiums = [Math.max(0, pool[0] - claims[0])]
    const util = [pool[0] > 0 ? Math.round((claims[0]*100)/pool[0]) : 0]
    return { months, premiums, claims, pool, util }
  }

  // Advanced actions
  async claimLoyaltyRewards(policyId: string, claimant: string): Promise<string> {
    await this.ensureSigner(claimant)
    this.setInvokerAndSigner(claimant)
    const tx = await this.client.claim_loyalty_rewards({ policy_id: BigInt(policyId), claimant })
    const res = await tx.signAndSend({
      signTransaction: async (xdr: string) => {
        const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, { address: claimant, networkPassphrase: networks.testnet.networkPassphrase })
        return { signedTxXdr }
      }
    })
    return this.formatAmount((res.result ?? BigInt(0)).toString())
  }

  async submitClaimForVote(policyId: string, claimant: string): Promise<string> {
    await this.ensureSigner(claimant)
    this.setInvokerAndSigner(claimant)
    const tx = await this.client.submit_claim_for_vote({ policy_id: BigInt(policyId), claimant })
    const res = await tx.signAndSend({
      signTransaction: async (xdr: string) => {
        const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, { address: claimant, networkPassphrase: networks.testnet.networkPassphrase })
        return { signedTxXdr }
      }
    })
    return (res.result ?? BigInt(0)).toString()
  }

  async voteOnClaim(claimId: string, voter: string, support: boolean): Promise<boolean> {
    await this.ensureSigner(voter)
    this.setInvokerAndSigner(voter)
    const tx = await this.client.vote_on_claim({ claim_id: BigInt(claimId), voter, support })
    const res = await tx.signAndSend({
      force: true,
      signTransaction: async (xdr: string) => {
        const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, { address: voter, networkPassphrase: networks.testnet.networkPassphrase })
        return { signedTxXdr }
      }
    })
    return !!res.result
  }

  async finalizeClaimVote(claimId: string): Promise<boolean> {
    const { address } = await this.walletKit!.getAddress()
    this.setInvokerAndSigner(address)
    const tx = await this.client.finalize_claim_vote({ claim_id: BigInt(claimId) })
    const res = await tx.signAndSend({
      signTransaction: async (xdr: string) => {
        const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, { address, networkPassphrase: networks.testnet.networkPassphrase })
        return { signedTxXdr }
      }
    })
    return !!res.result
  }

  async adjustPremium(policyId: string, newPremium: string, admin: string): Promise<void> {
    await this.ensureSigner(admin)
    this.setInvokerAndSigner(admin)
    const tx = await this.client.adjust_premium({ policy_id: BigInt(policyId), new_premium: this.parseAmount(newPremium), admin })
    await tx.signAndSend({
      signTransaction: async (xdr: string) => {
        const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, { address: admin, networkPassphrase: networks.testnet.networkPassphrase })
        return { signedTxXdr }
      }
    })
  }

  async setProtocolFeeBps(admin: string, bps: number): Promise<void> {
    await this.ensureSigner(admin)
    this.setInvokerAndSigner(admin)
    const tx = await this.client.set_protocol_fee_bps({ admin, bps: BigInt(bps) as any })
    await tx.signAndSend({
      signTransaction: async (xdr: string) => {
        const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, { address: admin, networkPassphrase: networks.testnet.networkPassphrase })
        return { signedTxXdr }
      }
    })
  }

  async setTreasury(admin: string, treasury: string): Promise<void> {
    await this.ensureSigner(admin)
    this.setInvokerAndSigner(admin)
    const tx = await this.client.set_treasury({ admin, treasury })
    await tx.signAndSend({
      signTransaction: async (xdr: string) => {
        const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, { address: admin, networkPassphrase: networks.testnet.networkPassphrase })
        return { signedTxXdr }
      }
    })
  }

  async flashClaim(policyId: string, claimant: string, claimAmount: string): Promise<boolean> {
    await this.ensureSigner(claimant)
    this.setInvokerAndSigner(claimant)
    const tx = await this.client.flash_claim({ policy_id: BigInt(policyId), claimant, claim_amount: this.parseAmount(claimAmount) })
    const res = await tx.signAndSend({
      signTransaction: async (xdr: string) => {
        const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, { address: claimant, networkPassphrase: networks.testnet.networkPassphrase })
        return { signedTxXdr }
      }
    })
    return !!res.result
  }

  async processMonthlyRenewals(): Promise<string> {
    const { address } = await this.walletKit!.getAddress()
    this.setInvokerAndSigner(address)
    const now = BigInt(Math.floor(Date.now()/1000))
    const tx = await this.client.process_monthly_renewals({ current_timestamp: now })
    const res = await tx.signAndSend({
      signTransaction: async (xdr: string) => {
        const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, { address, networkPassphrase: networks.testnet.networkPassphrase })
        return { signedTxXdr }
      }
    })
    return (res.result ?? BigInt(0)).toString()
  }

// contract-service.ts
// ... (keep all your existing imports, interfaces, and helper functions like formatAmount, formatPolicy)

// Add the formatPolicy helper if you haven't already
private formatPolicy(policy: Policy): PolicyData {
    // This helper determines the status based on the decoded policy object
    const getPolicyStatus = (p: Policy): 'Active' | 'Canceled' | 'Expiring Soon' | 'Expired' => {
        if (p.canceled) return 'Canceled';
        if (!p.active) return 'Expired';

        const now = Math.floor(Date.now() / 1000);
        const nextPaymentDue = Number(p.next_payment_due);
        const gracePeriodEnd = Number(p.grace_period_end);

        if (now > gracePeriodEnd) return 'Expired';
        if (now > nextPaymentDue) return 'Expiring Soon';

        return 'Active';
    };
    
    return {
        id: policy.id.toString(),
        active: policy.active,
        assetSymbol: policy.asset_symbol,
        buyer: policy.buyer,
        canceled: policy.canceled,
        coverageAmount: this.formatAmount(policy.coverage_amount),
        gracePeriodEnd: new Date(Number(policy.grace_period_end) * 1000).toISOString(),
        lastPaymentTimestamp: new Date(Number(policy.last_payment_timestamp) * 1000).toISOString(),
        monthlyPremium: this.formatAmount(policy.monthly_premium),
        monthsActive: Number(policy.months_active),
        nextPaymentDue: new Date(Number(policy.next_payment_due) * 1000).toISOString(),
        strikePrice: this.formatOracle(policy.strike_price),
        totalPremiumsPaid: this.formatAmount(policy.total_premiums_paid),
        status: getPolicyStatus(policy),
        expirationDate: new Date(Number(policy.grace_period_end) * 1000).toLocaleDateString(),
    };
}

// Re-implemented getUserPolicies function
async getUserPolicies(userAddress: string): Promise<PolicyData[]> {
    const userPolicies: PolicyData[] = [];

    try {
        console.log(`🔄 ContractService: Fetching policies for user: ${userAddress}`);

        // Fetch list of policy IDs owned by user
        const idsTx = await this.client.get_policies_by_buyer({ buyer: userAddress });
        const idsSim = await idsTx.simulate();
        console.log('📊 ContractService: Raw policy IDs result:', idsSim);
        const ids: bigint[] = Array.isArray(idsSim.result) ? idsSim.result : [];
        console.log('📊 ContractService: Parsed policy IDs:', ids);

        if (ids.length === 0) {
            console.log(`✅ ContractService: No policies found for user ${userAddress}.`);
            return [];
        }

        for (const id of ids) {
            try {
                // Fetch full policy data by ID
                const policyTx = await this.client.get_policy({ policy_id: id });
                const policySim = await policyTx.simulate();
                console.log(`📊 ContractService: Raw policy data for ID ${id.toString()}:`, policySim);

                // Unwrap Option<Policy> if present, or accept bare Policy
                const res: any = policySim.result;
                const policy: Policy | null = (res && typeof res === 'object' && 'some' in res) ? (res as any).some : res ?? null;
                if (!policy) {
                    console.log(`ℹ️ ContractService: Policy ${id.toString()} is None/absent.`);
                    continue;
                }

                userPolicies.push(this.formatPolicy(policy));
            } catch (error) {
                console.error(`❌ ContractService: Error fetching policy ID ${id.toString()}:`, error);
                // Continue to the next policy even if one fails
            }
        }
        console.log(`✅ ContractService: Successfully fetched and processed ${userPolicies.length} policies.`);
        return userPolicies;
    } catch (error) {
        console.error(`❌ ContractService: Error in getUserPolicies for ${userAddress}:`, error);
        throw error;
    }
}




  // Create new policy
  async createPolicy(params: CreatePolicyParams): Promise<string> {
    console.log('🔄 ContractService: Starting createPolicy with params:', params)
    if (!this.walletKit) {
      console.error('❌ ContractService: Wallet not connected')
      throw new Error('Wallet not connected')
    }

    try {
      console.log('📡 ContractService: Creating monthly policy transaction...')
      const toOracleScale = (v: string): bigint => {
        // 14 decimal places for oracle prices
        const n = Math.round(parseFloat(v) * 1e14)
        return BigInt(n)
      }
      const contractParams = {
        buyer: params.buyer,
        asset_symbol: params.assetSymbol,
        strike_price: toOracleScale(params.strikePrice),
        coverage_amount: this.parseAmount(params.coverageAmount),
        monthly_premium: this.parseAmount(params.monthlyPremium)
      }
      console.log('📊 ContractService: Contract parameters:', contractParams)

      // Validate signer matches buyer and set invoker/signing context before building tx
      await this.ensureSigner(params.buyer)
      this.setInvokerAndSigner(params.buyer)

      // Ensure allowance for first premium
      await this.ensureKaleAllowance(params.buyer, contractParams.monthly_premium)

      const tx = await this.client.create_monthly_policy(contractParams)
      console.log('✅ ContractService: Transaction created, getting XDR...')

      const txXdr = tx.toXDR()
      console.log('📄 ContractService: Transaction XDR:', txXdr)

      console.log('📡 ContractService: Submitting transaction to network...')
      const result = await tx.signAndSend({
        force: true,
        signTransaction: async (xdr: string) => {
          console.log('🔐 ContractService: SignTransaction callback called with XDR:', xdr)
          const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, {
            address: params.buyer,
            networkPassphrase: networks.testnet.networkPassphrase
          })
          return { signedTxXdr }
        }
      })
      console.log('✅ ContractService: Transaction submitted successfully:', result)
      const policyId = result.result?.toString() || 'Policy created successfully'
      console.log('🎉 ContractService: Policy created with ID:', policyId)
      return policyId
      
    } catch (error:any) {
      console.error('❌ ContractService: Error creating policy:', error)
      console.error('❌ ContractService: Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        params
      })
      throw error
    }
  }

  // Pay monthly premium
  async payMonthlyPremium(policyId: string, caller: string): Promise<boolean> {
    console.log('🔄 ContractService: Starting payMonthlyPremium for policy:', policyId, 'caller:', caller)
    if (!this.walletKit) {
      console.error('❌ ContractService: Wallet not connected')
      throw new Error('Wallet not connected')
    }

    try {
      // Validate signer matches caller and set invoker/signing context before building tx
      await this.ensureSigner(caller)
      this.setInvokerAndSigner(caller)

      // Need the policy to read the premium amount to approve
      const policyTx = await this.client.get_policy({ policy_id: BigInt(policyId) })
      const policyRes = await policyTx.simulate()
      const monthlyPremium: bigint = policyRes.result?.monthly_premium || BigInt(0)

      // Ensure allowance for premium
      await this.ensureKaleAllowance(caller, monthlyPremium)

      console.log('📡 ContractService: Creating pay premium transaction...')
      const tx = await this.client.pay_monthly_premium({
        policy_id: BigInt(policyId),
        caller
      })

      console.log('📡 ContractService: Submitting premium payment to network...')
      const result = await tx.signAndSend({
        force: true,
        signTransaction: async (xdr: string) => {
          console.log('🔐 ContractService: Premium payment signTransaction callback called')
          const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, {
            address: caller,
            networkPassphrase: networks.testnet.networkPassphrase
          })
          return { signedTxXdr }
        }
      })
      
      console.log('✅ ContractService: Premium payment result:', result)
      const success = result.result || false
      console.log('🎉 ContractService: Premium payment success:', success)
      return success
    } catch (error:any) {
      console.error('❌ ContractService: Error paying monthly premium:', error)
      console.error('❌ ContractService: Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        policyId,
        caller
      })
      throw error
    }
  }

  // Cancel policy
  async cancelPolicy(policyId: string, caller: string): Promise<boolean> {
    console.log('🔄 ContractService: Starting cancelPolicy for policy:', policyId, 'caller:', caller)
    if (!this.walletKit) {
      console.error('❌ ContractService: Wallet not connected')
      throw new Error('Wallet not connected')
    }

    try {
      // Validate signer matches caller and set invoker/signing context before building tx
      await this.ensureSigner(caller)
      this.setInvokerAndSigner(caller)

      console.log('📡 ContractService: Creating cancel policy transaction...')
      const tx = await this.client.cancel_policy({
        policy_id: BigInt(policyId),
        caller
      })

      console.log('📡 ContractService: Submitting policy cancellation to network...')
      const result = await tx.signAndSend({
        signTransaction: async (xdr: string) => {
          console.log('🔐 ContractService: Cancel policy signTransaction callback called')
          const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, {
            address: caller,
            networkPassphrase: networks.testnet.networkPassphrase
          })
          return { signedTxXdr }
        }
      })
      
      console.log('✅ ContractService: Policy cancellation result:', result)
      const success = result.result || false
      console.log('🎉 ContractService: Policy cancellation success:', success)
      return success
    } catch (error:any) {
      console.error('❌ ContractService: Error canceling policy:', error)
      console.error('❌ ContractService: Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        policyId,
        caller
      })
      throw error
    }
  }

  // Check and payout claim
  async checkAndPayout(policyId: string): Promise<boolean> {
    console.log('🔄 ContractService: Starting checkAndPayout for policy:', policyId)
    if (!this.walletKit) {
      console.error('❌ ContractService: Wallet not connected')
      throw new Error('Wallet not connected')
    }

    try {
      const currentTimestamp = BigInt(Math.floor(Date.now() / 1000))
      console.log('📊 ContractService: Current timestamp:', currentTimestamp.toString())
      
      console.log('📡 ContractService: Creating check and payout transaction...')
      const tx = await this.client.check_and_payout({
        policy_id: BigInt(policyId),
        current_unix_timestamp: currentTimestamp
      })

      console.log('📡 ContractService: Submitting check and payout to network...')
      const result = await tx.signAndSend({
        force: true,
        signTransaction: async (xdr: string) => {
          const { address } = await this.walletKit!.getAddress()
          const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, {
            address,
            networkPassphrase: networks.testnet.networkPassphrase
          })
          return { signedTxXdr }
        }
      })
      console.log('✅ ContractService: Check and payout result:', result)
      const success = !!result.result
      console.log('🎉 ContractService: Check and payout success:', success)
      return success
    } catch (error:any) {
      console.error('❌ ContractService: Error checking and paying out claim:', error)
      console.error('❌ ContractService: Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        policyId
      })
      throw error
    }
  }

  // Add liquidity to pool
  async addToPool(funder: string, amount: string): Promise<void> {
    console.log('🔄 ContractService: Starting addToPool - funder:', funder, 'amount:', amount)
    if (!this.walletKit) {
      console.error('❌ ContractService: Wallet not connected')
      throw new Error('Wallet not connected')
    }

    try {
      const parsedAmount = this.parseAmount(amount)
      console.log('📊 ContractService: Parsed amount:', parsedAmount.toString())
      
      console.log('📡 ContractService: Creating add to pool transaction...')
      // Validate signer matches funder and set invoker/signing context
      await this.ensureSigner(funder)
      this.setInvokerAndSigner(funder)

      // Ensure allowance for funding amount
      await this.ensureKaleAllowance(funder, parsedAmount)

      const tx = await this.client.add_to_pool({
        funder,
        amount: parsedAmount
      })

      console.log('📡 ContractService: Submitting pool funding to network...')
      await tx.signAndSend({
        signTransaction: async (xdr: string) => {
          console.log('🔐 ContractService: Add to pool signTransaction callback called')
          const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, {
            address: funder,
            networkPassphrase: networks.testnet.networkPassphrase
          })
          return { signedTxXdr }
        }
      })
      
      console.log('🎉 ContractService: Successfully added to pool!')
    } catch (error:any) {
      console.error('❌ ContractService: Error adding to pool:', error)
      console.error('❌ ContractService: Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        funder,
        amount
      })
      throw error
    }
  }

  // Withdraw liquidity from pool by burning LP shares
  async withdrawFromPool(lp: string, shares: string): Promise<string> {
    console.log('🔄 ContractService: Starting withdrawFromPool - lp:', lp, 'shares:', shares)
    if (!this.walletKit) throw new Error('Wallet not connected')
    try {
      const sharesBig = this.parseAmount(shares)
      await this.ensureSigner(lp)
      this.setInvokerAndSigner(lp)
      const tx = await this.client.withdraw_from_pool({ lp, shares: sharesBig })
      const result = await tx.signAndSend({
        signTransaction: async (xdr: string) => {
          const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, {
            address: lp,
            networkPassphrase: networks.testnet.networkPassphrase,
          })
          return { signedTxXdr }
        }
      })
      const amountOut = (result.result ?? BigInt(0)).toString()
      console.log('✅ ContractService: Withdraw result amountOut:', amountOut)
      return this.formatAmount(amountOut)
    } catch (error:any) {
      console.error('❌ ContractService: Error withdrawing from pool:', error)
      throw error
    }
  }

  // LP info: shares and share value
  async getLpInfo(lp: string): Promise<{ shares: string; shareValue: string }> {
    try {
      const [sharesTx, totalSharesTx, poolTx] = await Promise.all([
        this.client.lp_shares_of({ lp }),
        this.client.total_shares(),
        this.client.pool_balance(),
      ])
      const [sharesSim, totalSharesSim, poolSim] = await Promise.all([
        sharesTx.simulate(), totalSharesTx.simulate(), poolTx.simulate()
      ])
      const shares = BigInt(sharesSim.result || '0')
      const totalShares = BigInt(totalSharesSim.result || '0')
      const pool = BigInt(poolSim.result || '0')
      const shareValue = totalShares > 0 ? (shares * pool) / totalShares : BigInt(0)
      return {
        shares: this.formatAmount(shares),
        shareValue: this.formatAmount(shareValue)
      }
    } catch (error:any) {
      console.error('❌ ContractService: Error getting LP info:', error)
      throw error
    }
  }

  // Get payment history
  async getPaymentHistory(policyId: string): Promise<PaymentRecord[]> {
    console.log('🔄 ContractService: Starting getPaymentHistory for policy:', policyId)
    try {
      console.log('📡 ContractService: Creating get payment history transaction...')
      const tx = await this.client.get_payment_history({
        policy_id: BigInt(policyId)
      })

      console.log('🔄 ContractService: Simulating payment history query...')
      const result = await tx.simulate()
      console.log('📊 ContractService: Payment history result:', result)
      
      const paymentHistory = result.result || []
      console.log('✅ ContractService: Found', paymentHistory.length, 'payment records')
      return paymentHistory
    } catch (error:any) {
      console.error('❌ ContractService: Error fetching payment history:', error)
      console.error('❌ ContractService: Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        policyId
      })
      throw error
    }
  }

  // Get events
  async getEvents(): Promise<string[]> {
    console.log('🔄 ContractService: Starting getEvents...')
    try {
      console.log('📡 ContractService: Creating get events transaction...')
      const tx = await this.client.get_events()
      
      console.log('🔄 ContractService: Simulating events query...')
      const result = await tx.simulate()
      console.log('📊 ContractService: Events result:', result)
      
      const events = result.result || []
      console.log('✅ ContractService: Found', events.length, 'events')
      return events
    } catch (error:any) {
      console.error('❌ ContractService: Error fetching events:', error)
      console.error('❌ ContractService: Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      })
      throw error
    }
  }

  // Initialize pool (admin function)
  async initializePool(adminAddress: string): Promise<void> {
    console.log('🔄 ContractService: Starting initializePool with admin:', adminAddress)
    if (!this.walletKit) {
      console.error('❌ ContractService: Wallet not connected')
      throw new Error('Wallet not connected')
    }

    try {
      // Validate signer matches admin and set invoker/signing context before building tx
      await this.ensureSigner(adminAddress)
      this.setInvokerAndSigner(adminAddress)

      console.log('📡 ContractService: Creating initialize pool transaction...')
      const tx = await this.client.initialize_pool()

      console.log('📡 ContractService: Submitting pool initialization to network...')
      await tx.signAndSend({
       signTransaction: async (xdr: string) => {
         console.log('🔐 ContractService: Initialize pool signTransaction callback called')
         const { signedTxXdr } = await this.walletKit!.signTransaction(xdr, {
           address: adminAddress,
           networkPassphrase: networks.testnet.networkPassphrase
         })
         return { signedTxXdr }
       }
      })
      
      console.log('🎉 ContractService: Pool initialized successfully!')
    } catch (error:any) {
      console.error('❌ ContractService: Error initializing pool:', error)
      console.error('❌ ContractService: Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        adminAddress
      })
      throw error
    }
  }
}
