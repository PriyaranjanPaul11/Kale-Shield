import { ethers } from 'ethers';
import { EvmPriceServiceConnection } from '@pythnetwork/pyth-evm-js';

export type Address = string;
export type U256 = ethers.BigNumber;
export type PriceIdentifier = string;

export interface InsurancePolicy {
  buyer: Address;
  coverageAmount: U256;
  gracePeriodEnd: number;
  id: number;
  lastClaimTimestamp: number;
  lastPaymentTimestamp: number;
  loyaltyRewardsClaimed: U256;
  monthlyPremium: U256;
  monthsActive: number;
  monthsSinceClaim: number;
  nextPaymentDue: number;
  strikePrice: U256;
  totalPremiumsPaid: U256;
}

export interface PaymentRecord {
  amount: U256;
  month: number;
  policyId: number;
  timestamp: number;
}

export interface ClaimVote {
  claimant: Address;
  id: number;
  noVotes: number;
  policyId: number;
  status: string;
  timestamp: number;
  totalVotes: number;
  yesVotes: number;
}

const InsuranceContractABI = [
  // Contract ABI
  "function createMonthlyPolicy(address buyer, string priceId, uint256 strikePrice, uint256 coverageAmount, uint256 monthlyPremium) external returns (uint64)",
  "function payMonthlyPremium(uint64 policyId) external returns (bool)",
  "function checkAndPayout(uint64 policyId) external returns (bool)",
  "function addToPool() external payable",
  "function withdrawFromPool(uint256 shares) external returns (uint256)",
  "function claimLoyaltyRewards(uint64 policyId) external returns (uint256)",
  "function validatePriceFeed(string priceId) external view returns (bool)",
  // Events
  "event PolicyCreated(uint64 indexed policyId, address indexed buyer)",
  "event PremiumPaid(uint64 indexed policyId, uint256 amount)",
  "event ClaimPaid(uint64 indexed policyId, uint256 amount)",
  "event Withdrawal(address indexed user, uint256 amount)"
];

export interface PythPrice {
  price: U256;
  confidence: U256;
  timestamp: number;
  expo: number;
}

export class InsuranceContractClient {
  private contract: ethers.Contract;
  private pyth: EvmPriceServiceConnection;

  constructor(
    contractAddress: string,
    pythNetworkUrl: string,
    provider: ethers.providers.Provider,
    signer?: ethers.Signer
  ) {
    this.contract = new ethers.Contract(
      contractAddress,
      InsuranceContractABI,
      signer || provider
    );
    this.pyth = new EvmPriceServiceConnection(pythNetworkUrl);
  }

  async getLatestPrice(priceId: PriceIdentifier): Promise<PythPrice> {
    const priceData = await this.pyth.getLatestPriceFeeds([priceId]);
    if (!priceData || !priceData[0]) {
      throw new Error('Price feed not found');
    }
    return {
      price: ethers.BigNumber.from(priceData[0].price),
      confidence: ethers.BigNumber.from(priceData[0].confidence),
      timestamp: priceData[0].publishTime,
      expo: priceData[0].expo,
    };
  }

  async createMonthlyPolicy(
    buyer: Address,
    priceId: PriceIdentifier,
    strikePrice: U256,
    coverageAmount: U256,
    monthlyPremium: U256
  ): Promise<number> {
    const tx = await this.contract.createMonthlyPolicy(
      buyer,
      priceId,
      strikePrice,
      coverageAmount,
      monthlyPremium
    );
    const receipt = await tx.wait();
    const event = receipt.events?.find(e => e.event === 'PolicyCreated');
    return event ? event.args.policyId.toNumber() : -1;
  }

  async payMonthlyPremium(policyId: number): Promise<boolean> {
    const tx = await this.contract.payMonthlyPremium(policyId);
    await tx.wait();
    return true;
  }

  async checkAndPayout(policyId: number): Promise<boolean> {
    const tx = await this.contract.checkAndPayout(policyId);
    await tx.wait();
    return true;
  }

  async addToPool(amount: U256): Promise<void> {
    const tx = await this.contract.addToPool({ value: amount });
    await tx.wait();
  }

  async withdrawFromPool(shares: U256): Promise<U256> {
    const tx = await this.contract.withdrawFromPool(shares);
    const receipt = await tx.wait();
    const event = receipt.events?.find(e => e.event === 'Withdrawal');
    return event ? event.args.amount : ethers.BigNumber.from(0);
  }

  async getLoyaltyRewards(policyId: number): Promise<U256> {
    return await this.contract.claimLoyaltyRewards(policyId);
  }

  async validatePriceFeed(priceId: PriceIdentifier): Promise<boolean> {
    return await this.contract.validatePriceFeed(priceId);
  }
}
}


export const networks = {
  testnet: {
    networkPassphrase: "Test SDF Network ; September 2015",
    contractId: "CC7CUFIHMEGOX5M6SZFFGZNJEIBU24GOTJYQA3OMBBKUCUV3PKJX53ZO",
  }
} as const


export interface Policy {
  active: boolean;
  asset_symbol: string;
  buyer: string;
  canceled: boolean;
  coverage_amount: u128;
  grace_period_end: u64;
  id: u64;
  last_claim_timestamp: u64;
  last_payment_timestamp: u64;
  loyalty_rewards_claimed: u128;
  monthly_premium: u128;
  months_active: u32;
  months_since_claim: u32;
  next_payment_due: u64;
  strike_price: u128;
  total_premiums_paid: u128;
}


export interface PaymentRecord {
  amount: u128;
  month: u32;
  policy_id: u64;
  timestamp: u64;
}


export interface ClaimProposal {
  claimant: string;
  executed: boolean;
  id: u64;
  no_votes: u32;
  policy_id: u64;
  start_ts: u64;
  yes_votes: u32;
}

export type DataKey = {tag: "PoolBalance", values: void} | {tag: "PolicyCounter", values: void} | {tag: "ClaimsPaid", values: void} | {tag: "TotalCoverage", values: void} | {tag: "Events", values: void} | {tag: "Policy", values: readonly [u64]} | {tag: "PaymentRecord", values: readonly [u64, u32]} | {tag: "PoliciesByBuyer", values: readonly [string]} | {tag: "GracePeriodDays", values: void} | {tag: "MonthlyRenewalFee", values: void} | {tag: "TotalShares", values: void} | {tag: "SharesByLP", values: readonly [string]} | {tag: "ProtocolFeeBps", values: void} | {tag: "Treasury", values: void} | {tag: "ClaimCounter", values: void} | {tag: "Claim", values: readonly [u64]} | {tag: "ClaimVotes", values: readonly [u64]} | {tag: "LoyaltyMonthsThreshold", values: void} | {tag: "LoyaltyRewardBps", values: void} | {tag: "FlashClaimThreshold", values: void};

export type ReflectorAsset = {tag: "Stellar", values: readonly [string]} | {tag: "Other", values: readonly [string]};


export interface PriceData {
  price: i128;
  timestamp: u64;
}

export interface Client {
  /**
   * Construct and simulate a initialize_pool transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  initialize_pool: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a create_monthly_policy transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  create_monthly_policy: ({buyer, asset_symbol, strike_price, coverage_amount, monthly_premium}: {buyer: string, asset_symbol: string, strike_price: u128, coverage_amount: u128, monthly_premium: u128}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u64>>

  /**
   * Construct and simulate a pay_monthly_premium transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  pay_monthly_premium: ({policy_id, caller}: {policy_id: u64, caller: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a cancel_policy transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  cancel_policy: ({policy_id, caller}: {policy_id: u64, caller: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a check_policy_status transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  check_policy_status: ({policy_id, current_timestamp}: {policy_id: u64, current_timestamp: u64}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a process_monthly_renewals transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  process_monthly_renewals: ({current_timestamp}: {current_timestamp: u64}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a check_and_payout transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  check_and_payout: ({policy_id, current_unix_timestamp}: {policy_id: u64, current_unix_timestamp: u64}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a add_to_pool transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  add_to_pool: ({funder, amount}: {funder: string, amount: u128}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a withdraw_from_pool transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  withdraw_from_pool: ({lp, shares}: {lp: string, shares: u128}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u128>>

  /**
   * Construct and simulate a set_grace_period transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  set_grace_period: ({admin, days}: {admin: string, days: u32}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a set_monthly_renewal_fee transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  set_monthly_renewal_fee: ({admin, fee}: {admin: string, fee: u128}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a set_protocol_fee_bps transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  set_protocol_fee_bps: ({admin, bps}: {admin: string, bps: u32}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a set_treasury transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  set_treasury: ({admin, treasury}: {admin: string, treasury: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a claim_loyalty_rewards transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  claim_loyalty_rewards: ({policy_id, claimant}: {policy_id: u64, claimant: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u128>>

  /**
   * Construct and simulate a submit_claim_for_vote transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  submit_claim_for_vote: ({policy_id, claimant}: {policy_id: u64, claimant: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u64>>

  /**
   * Construct and simulate a vote_on_claim transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  vote_on_claim: ({claim_id, voter, support}: {claim_id: u64, voter: string, support: boolean}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a finalize_claim_vote transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  finalize_claim_vote: ({claim_id}: {claim_id: u64}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a adjust_premium transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  adjust_premium: ({policy_id, new_premium, admin}: {policy_id: u64, new_premium: u128, admin: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a flash_claim transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  flash_claim: ({policy_id, claimant, claim_amount}: {policy_id: u64, claimant: string, claim_amount: u128}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a get_pool_risk_score transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_pool_risk_score: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u128>>

  /**
   * Construct and simulate a get_policy transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_policy: ({policy_id}: {policy_id: u64}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Policy>>

  /**
   * Construct and simulate a total_coverage transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  total_coverage: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u128>>

  /**
   * Construct and simulate a pool_balance transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  pool_balance: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u128>>

  /**
   * Construct and simulate a claims_paid transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  claims_paid: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u128>>

  /**
   * Construct and simulate a active_policy_count transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  active_policy_count: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u64>>

  /**
   * Construct and simulate a get_events transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_events: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Array<string>>>

  /**
   * Construct and simulate a get_payment_history transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_payment_history: ({policy_id}: {policy_id: u64}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Array<PaymentRecord>>>

  /**
   * Construct and simulate a get_policies_by_buyer transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_policies_by_buyer: ({buyer}: {buyer: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Array<u64>>>

  /**
   * Construct and simulate a policy_counter transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  policy_counter: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u64>>

  /**
   * Construct and simulate a total_shares transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  total_shares: (options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u128>>

  /**
   * Construct and simulate a lp_shares_of transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  lp_shares_of: ({lp}: {lp: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<u128>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAAAQAAAAAAAAAAAAAABlBvbGljeQAAAAAAEAAAAAAAAAAGYWN0aXZlAAAAAAABAAAAAAAAAAxhc3NldF9zeW1ib2wAAAARAAAAAAAAAAVidXllcgAAAAAAABMAAAAAAAAACGNhbmNlbGVkAAAAAQAAAAAAAAAPY292ZXJhZ2VfYW1vdW50AAAAAAoAAAAAAAAAEGdyYWNlX3BlcmlvZF9lbmQAAAAGAAAAAAAAAAJpZAAAAAAABgAAAAAAAAAUbGFzdF9jbGFpbV90aW1lc3RhbXAAAAAGAAAAAAAAABZsYXN0X3BheW1lbnRfdGltZXN0YW1wAAAAAAAGAAAAAAAAABdsb3lhbHR5X3Jld2FyZHNfY2xhaW1lZAAAAAAKAAAAAAAAAA9tb250aGx5X3ByZW1pdW0AAAAACgAAAAAAAAANbW9udGhzX2FjdGl2ZQAAAAAAAAQAAAAAAAAAEm1vbnRoc19zaW5jZV9jbGFpbQAAAAAABAAAAAAAAAAQbmV4dF9wYXltZW50X2R1ZQAAAAYAAAAAAAAADHN0cmlrZV9wcmljZQAAAAoAAAAAAAAAE3RvdGFsX3ByZW1pdW1zX3BhaWQAAAAACg==",
        "AAAAAQAAAAAAAAAAAAAADVBheW1lbnRSZWNvcmQAAAAAAAAEAAAAAAAAAAZhbW91bnQAAAAAAAoAAAAAAAAABW1vbnRoAAAAAAAABAAAAAAAAAAJcG9saWN5X2lkAAAAAAAABgAAAAAAAAAJdGltZXN0YW1wAAAAAAAABg==",
        "AAAAAQAAAAAAAAAAAAAADUNsYWltUHJvcG9zYWwAAAAAAAAHAAAAAAAAAAhjbGFpbWFudAAAABMAAAAAAAAACGV4ZWN1dGVkAAAAAQAAAAAAAAACaWQAAAAAAAYAAAAAAAAACG5vX3ZvdGVzAAAABAAAAAAAAAAJcG9saWN5X2lkAAAAAAAABgAAAAAAAAAIc3RhcnRfdHMAAAAGAAAAAAAAAAl5ZXNfdm90ZXMAAAAAAAAE",
        "AAAAAgAAAAAAAAAAAAAAB0RhdGFLZXkAAAAAFAAAAAAAAAAAAAAAC1Bvb2xCYWxhbmNlAAAAAAAAAAAAAAAADVBvbGljeUNvdW50ZXIAAAAAAAAAAAAAAAAAAApDbGFpbXNQYWlkAAAAAAAAAAAAAAAAAA1Ub3RhbENvdmVyYWdlAAAAAAAAAAAAAAAAAAAGRXZlbnRzAAAAAAABAAAAAAAAAAZQb2xpY3kAAAAAAAEAAAAGAAAAAQAAAAAAAAANUGF5bWVudFJlY29yZAAAAAAAAAIAAAAGAAAABAAAAAEAAAAAAAAAD1BvbGljaWVzQnlCdXllcgAAAAABAAAAEwAAAAAAAAAAAAAAD0dyYWNlUGVyaW9kRGF5cwAAAAAAAAAAAAAAABFNb250aGx5UmVuZXdhbEZlZQAAAAAAAAAAAAAAAAAAC1RvdGFsU2hhcmVzAAAAAAEAAAAAAAAAClNoYXJlc0J5TFAAAAAAAAEAAAATAAAAAAAAAAAAAAAOUHJvdG9jb2xGZWVCcHMAAAAAAAAAAAAAAAAACFRyZWFzdXJ5AAAAAAAAAAAAAAAMQ2xhaW1Db3VudGVyAAAAAQAAAAAAAAAFQ2xhaW0AAAAAAAABAAAABgAAAAEAAAAAAAAACkNsYWltVm90ZXMAAAAAAAEAAAAGAAAAAAAAAAAAAAAWTG95YWx0eU1vbnRoc1RocmVzaG9sZAAAAAAAAAAAAAAAAAAQTG95YWx0eVJld2FyZEJwcwAAAAAAAAAAAAAAE0ZsYXNoQ2xhaW1UaHJlc2hvbGQA",
        "AAAAAgAAAAAAAAAAAAAADlJlZmxlY3RvckFzc2V0AAAAAAACAAAAAQAAAAAAAAAHU3RlbGxhcgAAAAABAAAAEwAAAAEAAAAAAAAABU90aGVyAAAAAAAAAQAAABE=",
        "AAAAAQAAAAAAAAAAAAAACVByaWNlRGF0YQAAAAAAAAIAAAAAAAAABXByaWNlAAAAAAAACwAAAAAAAAAJdGltZXN0YW1wAAAAAAAABg==",
        "AAAAAAAAAAAAAAAPaW5pdGlhbGl6ZV9wb29sAAAAAAAAAAAA",
        "AAAAAAAAAAAAAAAVY3JlYXRlX21vbnRobHlfcG9saWN5AAAAAAAABQAAAAAAAAAFYnV5ZXIAAAAAAAATAAAAAAAAAAxhc3NldF9zeW1ib2wAAAARAAAAAAAAAAxzdHJpa2VfcHJpY2UAAAAKAAAAAAAAAA9jb3ZlcmFnZV9hbW91bnQAAAAACgAAAAAAAAAPbW9udGhseV9wcmVtaXVtAAAAAAoAAAABAAAABg==",
        "AAAAAAAAAAAAAAATcGF5X21vbnRobHlfcHJlbWl1bQAAAAACAAAAAAAAAAlwb2xpY3lfaWQAAAAAAAAGAAAAAAAAAAZjYWxsZXIAAAAAABMAAAABAAAAAQ==",
        "AAAAAAAAAAAAAAANY2FuY2VsX3BvbGljeQAAAAAAAAIAAAAAAAAACXBvbGljeV9pZAAAAAAAAAYAAAAAAAAABmNhbGxlcgAAAAAAEwAAAAEAAAAB",
        "AAAAAAAAAAAAAAATY2hlY2tfcG9saWN5X3N0YXR1cwAAAAACAAAAAAAAAAlwb2xpY3lfaWQAAAAAAAAGAAAAAAAAABFjdXJyZW50X3RpbWVzdGFtcAAAAAAAAAYAAAABAAAAAQ==",
        "AAAAAAAAAAAAAAAYcHJvY2Vzc19tb250aGx5X3JlbmV3YWxzAAAAAQAAAAAAAAARY3VycmVudF90aW1lc3RhbXAAAAAAAAAGAAAAAQAAAAQ=",
        "AAAAAAAAAAAAAAAQY2hlY2tfYW5kX3BheW91dAAAAAIAAAAAAAAACXBvbGljeV9pZAAAAAAAAAYAAAAAAAAAFmN1cnJlbnRfdW5peF90aW1lc3RhbXAAAAAAAAYAAAABAAAAAQ==",
        "AAAAAAAAAAAAAAALYWRkX3RvX3Bvb2wAAAAAAgAAAAAAAAAGZnVuZGVyAAAAAAATAAAAAAAAAAZhbW91bnQAAAAAAAoAAAAA",
        "AAAAAAAAAAAAAAASd2l0aGRyYXdfZnJvbV9wb29sAAAAAAACAAAAAAAAAAJscAAAAAAAEwAAAAAAAAAGc2hhcmVzAAAAAAAKAAAAAQAAAAo=",
        "AAAAAAAAAAAAAAAQc2V0X2dyYWNlX3BlcmlvZAAAAAIAAAAAAAAABWFkbWluAAAAAAAAEwAAAAAAAAAEZGF5cwAAAAQAAAAA",
        "AAAAAAAAAAAAAAAXc2V0X21vbnRobHlfcmVuZXdhbF9mZWUAAAAAAgAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAAAAAANmZWUAAAAACgAAAAA=",
        "AAAAAAAAAAAAAAAUc2V0X3Byb3RvY29sX2ZlZV9icHMAAAACAAAAAAAAAAVhZG1pbgAAAAAAABMAAAAAAAAAA2JwcwAAAAAEAAAAAA==",
        "AAAAAAAAAAAAAAAMc2V0X3RyZWFzdXJ5AAAAAgAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAAAAAAh0cmVhc3VyeQAAABMAAAAA",
        "AAAAAAAAAAAAAAAVY2xhaW1fbG95YWx0eV9yZXdhcmRzAAAAAAAAAgAAAAAAAAAJcG9saWN5X2lkAAAAAAAABgAAAAAAAAAIY2xhaW1hbnQAAAATAAAAAQAAAAo=",
        "AAAAAAAAAAAAAAAVc3VibWl0X2NsYWltX2Zvcl92b3RlAAAAAAAAAgAAAAAAAAAJcG9saWN5X2lkAAAAAAAABgAAAAAAAAAIY2xhaW1hbnQAAAATAAAAAQAAAAY=",
        "AAAAAAAAAAAAAAANdm90ZV9vbl9jbGFpbQAAAAAAAAMAAAAAAAAACGNsYWltX2lkAAAABgAAAAAAAAAFdm90ZXIAAAAAAAATAAAAAAAAAAdzdXBwb3J0AAAAAAEAAAABAAAAAQ==",
        "AAAAAAAAAAAAAAATZmluYWxpemVfY2xhaW1fdm90ZQAAAAABAAAAAAAAAAhjbGFpbV9pZAAAAAYAAAABAAAAAQ==",
        "AAAAAAAAAAAAAAAOYWRqdXN0X3ByZW1pdW0AAAAAAAMAAAAAAAAACXBvbGljeV9pZAAAAAAAAAYAAAAAAAAAC25ld19wcmVtaXVtAAAAAAoAAAAAAAAABWFkbWluAAAAAAAAEwAAAAA=",
        "AAAAAAAAAAAAAAALZmxhc2hfY2xhaW0AAAAAAwAAAAAAAAAJcG9saWN5X2lkAAAAAAAABgAAAAAAAAAIY2xhaW1hbnQAAAATAAAAAAAAAAxjbGFpbV9hbW91bnQAAAAKAAAAAQAAAAE=",
        "AAAAAAAAAAAAAAATZ2V0X3Bvb2xfcmlza19zY29yZQAAAAAAAAAAAQAAAAo=",
        "AAAAAAAAAAAAAAAKZ2V0X3BvbGljeQAAAAAAAQAAAAAAAAAJcG9saWN5X2lkAAAAAAAABgAAAAEAAAfQAAAABlBvbGljeQAA",
        "AAAAAAAAAAAAAAAOdG90YWxfY292ZXJhZ2UAAAAAAAAAAAABAAAACg==",
        "AAAAAAAAAAAAAAAMcG9vbF9iYWxhbmNlAAAAAAAAAAEAAAAK",
        "AAAAAAAAAAAAAAALY2xhaW1zX3BhaWQAAAAAAAAAAAEAAAAK",
        "AAAAAAAAAAAAAAATYWN0aXZlX3BvbGljeV9jb3VudAAAAAAAAAAAAQAAAAY=",
        "AAAAAAAAAAAAAAAKZ2V0X2V2ZW50cwAAAAAAAAAAAAEAAAPqAAAAEQ==",
        "AAAAAAAAAAAAAAATZ2V0X3BheW1lbnRfaGlzdG9yeQAAAAABAAAAAAAAAAlwb2xpY3lfaWQAAAAAAAAGAAAAAQAAA+oAAAfQAAAADVBheW1lbnRSZWNvcmQAAAA=",
        "AAAAAAAAAAAAAAAVZ2V0X3BvbGljaWVzX2J5X2J1eWVyAAAAAAAAAQAAAAAAAAAFYnV5ZXIAAAAAAAATAAAAAQAAA+oAAAAG",
        "AAAAAAAAAAAAAAAOcG9saWN5X2NvdW50ZXIAAAAAAAAAAAABAAAABg==",
        "AAAAAAAAAAAAAAAMdG90YWxfc2hhcmVzAAAAAAAAAAEAAAAK",
        "AAAAAAAAAAAAAAAMbHBfc2hhcmVzX29mAAAAAQAAAAAAAAACbHAAAAAAABMAAAABAAAACg==" ]),
      options
    )
  }
  public readonly fromJSON = {
    initialize_pool: this.txFromJSON<null>,
        create_monthly_policy: this.txFromJSON<u64>,
        pay_monthly_premium: this.txFromJSON<boolean>,
        cancel_policy: this.txFromJSON<boolean>,
        check_policy_status: this.txFromJSON<boolean>,
        process_monthly_renewals: this.txFromJSON<u32>,
        check_and_payout: this.txFromJSON<boolean>,
        add_to_pool: this.txFromJSON<null>,
        withdraw_from_pool: this.txFromJSON<u128>,
        set_grace_period: this.txFromJSON<null>,
        set_monthly_renewal_fee: this.txFromJSON<null>,
        set_protocol_fee_bps: this.txFromJSON<null>,
        set_treasury: this.txFromJSON<null>,
        claim_loyalty_rewards: this.txFromJSON<u128>,
        submit_claim_for_vote: this.txFromJSON<u64>,
        vote_on_claim: this.txFromJSON<boolean>,
        finalize_claim_vote: this.txFromJSON<boolean>,
        adjust_premium: this.txFromJSON<null>,
        flash_claim: this.txFromJSON<boolean>,
        get_pool_risk_score: this.txFromJSON<u128>,
        get_policy: this.txFromJSON<Policy>,
        total_coverage: this.txFromJSON<u128>,
        pool_balance: this.txFromJSON<u128>,
        claims_paid: this.txFromJSON<u128>,
        active_policy_count: this.txFromJSON<u64>,
        get_events: this.txFromJSON<Array<string>>,
        get_payment_history: this.txFromJSON<Array<PaymentRecord>>,
        get_policies_by_buyer: this.txFromJSON<Array<u64>>,
        policy_counter: this.txFromJSON<u64>,
        total_shares: this.txFromJSON<u128>,
        lp_shares_of: this.txFromJSON<u128>
  }
}
