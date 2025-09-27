use rsk_contract::prelude::*;
use ethers::{
    types::{Address, U256},
    core::types::TransactionRequest,
};
use pyth_sdk::{PriceIdentifier, Price};
use pyth_sdk_solidity::PriceFeed;
use serde::{Serialize, Deserialize};

// RSK Mainnet KALE token address (example)
const KALE_TOKEN: &str = "0x1234567890123456789012345678901234567890";
// RSK Mainnet Treasury address
const DEFAULT_TREASURY: &str = "0x0987654321098765432109876543210987654321";
// Pyth Network RSK contract address
const PYTH_CONTRACT: &str = "0xA2aa501b19aff244D90cc15a4Cf739D2725B5729";

#[derive(Serialize, Deserialize)]
pub struct InsuranceContract {
    owner: Address,
    pyth_feed: PriceFeed,
}

pub trait InsuranceContractTrait {
    fn initialize_pool(&mut self, owner: Address);

    // Subscription-based insurance with Pyth price feed integration
    fn create_monthly_policy(
        &mut self,
        buyer: Address,
        price_feed_id: PriceIdentifier,
        strike_price: U256,
        coverage_amount: U256,
        monthly_premium: U256,
    ) -> u64;

    fn pay_monthly_premium(&mut self, policy_id: u64, caller: Address) -> Result<bool>;
    fn cancel_policy(&mut self, policy_id: u64, caller: Address) -> Result<bool>;
    fn check_policy_status(&self, policy_id: u64) -> Result<bool>;
    fn process_monthly_renewals(&mut self) -> Result<u32>;
    fn check_and_payout(&mut self, policy_id: u64) -> Result<bool>;

    // Pool management with RSK token handling
    fn add_to_pool(&mut self, funder: Address, amount: U256) -> Result<()>;
    fn withdraw_from_pool(&mut self, lp: Address, shares: U256) -> Result<U256>;

    // Governance/admin with RSK-specific authentication
    fn set_grace_period(&mut self, days: u32) -> Result<()>;
    fn set_monthly_renewal_fee(&mut self, fee: U256) -> Result<()>;
    fn set_protocol_fee_bps(&mut self, bps: u32) -> Result<()>;
    fn set_treasury(&mut self, treasury: Address) -> Result<()>;

    // Pyth price feed management
    fn update_price_feed(&mut self, feed_id: PriceIdentifier) -> Result<Price>;
    fn get_latest_price(&self, feed_id: PriceIdentifier) -> Result<Price>;

    // Advanced features with Pyth price validation
    fn claim_loyalty_rewards(&mut self, policy_id: u64, claimant: Address) -> Result<U256>;
    fn submit_claim_for_vote(&mut self, policy_id: u64, claimant: Address) -> Result<u64>;
    fn vote_on_claim(&mut self, claim_id: u64, voter: Address, support: bool) -> Result<bool>;
    fn finalize_claim_vote(&mut self, claim_id: u64) -> Result<bool>;
    fn adjust_premium(&mut self, policy_id: u64, new_premium: U256) -> Result<()>;

    // Pyth-specific price feed functions
    fn validate_price_feed(&self, feed_id: PriceIdentifier) -> Result<bool>;
    fn get_price_and_confidence(&self, feed_id: PriceIdentifier) -> Result<(U256, U256)>;
}

#[contractimpl]
impl InsuranceContract {
    pub fn new() -> Self {
        Self {
            owner: Address::zero(),
            pyth_feed: PriceFeed::new(PYTH_CONTRACT.parse().unwrap()),
        }
    }

    pub fn update_price_feed(&mut self, feed_id: PriceIdentifier) -> Result<Price> {
        let price = self.pyth_feed.get_price(feed_id)?;
        Ok(price)
    }

    pub fn get_latest_price(&self, feed_id: PriceIdentifier) -> Result<Price> {
        let price = self.pyth_feed.get_price(feed_id)?;
        if price.price_timestamp < block_timestamp() - 60 {
            return Err(Error::StalePrice);
        }
        Ok(price)
    }

    pub fn validate_price_feed(&self, feed_id: PriceIdentifier) -> Result<bool> {
        let price = self.get_latest_price(feed_id)?;
        Ok(price.confidence < price.price / 100) // Ensure confidence interval is less than 1%
    }

    pub fn get_price_and_confidence(&self, feed_id: PriceIdentifier) -> Result<(U256, U256)> {
        let price = self.get_latest_price(feed_id)?;
        Ok((U256::from(price.price), U256::from(price.confidence)))
    }
}
    fn flash_claim(env: Env, policy_id: u64, claimant: Address, claim_amount: u128) -> bool;
    fn get_pool_risk_score(env: Env) -> u128;

    // Getters
    fn get_policy(env: Env, policy_id: u64) -> Policy;
    fn get_payment_history(env: Env, policy_id: u64) -> Vec<PaymentRecord>;
    fn total_coverage(env: Env) -> u128;
    fn pool_balance(env: Env) -> u128;
    fn claims_paid(env: Env) -> u128;
    fn active_policy_count(env: Env) -> u64;
    fn get_events(env: Env) -> Vec<Symbol>;
    fn get_policies_by_buyer(env: Env, buyer: Address) -> Vec<u64>;
    fn policy_counter(env: Env) -> u64;
    fn total_shares(env: Env) -> u128;
    fn lp_shares_of(env: Env, lp: Address) -> u128;
}

// Data structures
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Policy {
    pub id: u64,
    pub buyer: Address,
    pub asset_symbol: Symbol,
    pub strike_price: u128,
    pub coverage_amount: u128,
    pub monthly_premium: u128,
    pub next_payment_due: u64,
    pub grace_period_end: u64,
    pub active: bool,
    pub canceled: bool,
    pub total_premiums_paid: u128,
    pub months_active: u32,
    pub last_payment_timestamp: u64,
    // Extended
    pub months_since_claim: u32,
    pub last_claim_timestamp: u64,
    pub loyalty_rewards_claimed: u128,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PaymentRecord {
    pub policy_id: u64,
    pub amount: u128,
    pub timestamp: u64,
    pub month: u32,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ClaimProposal {
    pub id: u64,
    pub policy_id: u64,
    pub claimant: Address,
    pub yes_votes: u32,
    pub no_votes: u32,
    pub start_ts: u64,
    pub executed: bool,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum DataKey {
    PoolBalance,
    PolicyCounter,
    ClaimsPaid,
    TotalCoverage,
    Events,
    Policy(u64),
    PaymentRecord(u64, u32), // policy_id, month
    PoliciesByBuyer(Address),
    GracePeriodDays,
    MonthlyRenewalFee,
    // LP accounting
    TotalShares,
    SharesByLP(Address),
    // Fees/treasury
    ProtocolFeeBps,   // basis points
    Treasury,
    // Governance / voting
    ClaimCounter,
    Claim( u64 ),
    ClaimVotes(u64),             // Map<Address,bool> as tiny map
    // Loyalty config
    LoyaltyMonthsThreshold,      // u32
    LoyaltyRewardBps,            // u32 (of premiums since last claim)
    // Flash claim
    FlashClaimThreshold,         // u128
}

// Oracle types
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum ReflectorAsset {
    Stellar(Address),
    Other(Symbol),
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PriceData {
    pub price: i128,
    pub timestamp: u64,
}

#[soroban_sdk::contractclient(name = "ReflectorClient")]
pub trait ReflectorTrait {
    fn lastprice(asset: ReflectorAsset) -> Option<PriceData>;
    fn price(asset: ReflectorAsset, timestamp: u64) -> Option<PriceData>;
    fn decimals() -> u32;
}

// Helpers
fn policy_key(_env: &Env, policy_id: u64) -> DataKey { DataKey::Policy(policy_id) }

fn append_event(env: &Env, event: Symbol) {
    let mut v: Vec<Symbol> = env.storage().instance().get(&DataKey::Events).unwrap_or(Vec::<Symbol>::new(env));
    v.push_back(event);
    env.storage().instance().set(&DataKey::Events, &v);
}

fn get_grace_period_seconds(env: &Env) -> u64 {
    let days = env.storage().instance().get(&DataKey::GracePeriodDays).unwrap_or(7u32);
    days as u64 * 24 * 60 * 60
}

fn calculate_next_payment_due(_env: &Env, current_timestamp: u64) -> u64 { current_timestamp + (30 * 24 * 60 * 60) }
fn is_in_grace_period(_env: &Env, policy: &Policy, current_timestamp: u64) -> bool { current_timestamp > policy.next_payment_due && current_timestamp <= policy.grace_period_end }
fn is_policy_expired(_env: &Env, policy: &Policy, current_timestamp: u64) -> bool { current_timestamp > policy.grace_period_end }

// Oracle routing
const REFLECTOR_ORACLE_STELLAR: &str = "CAVLP5DH2GJPZMVO7IJY4CVOD5MWEFTJFVPD2YY2FQXOQHRGHK4D6HLP"; // Stellar Pubnet feed (USDC base)
const REFLECTOR_ORACLE_FX: &str = "CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W"; // FX (USD base)
const REFLECTOR_ORACLE_CEX: &str = "CCYOZJCOPG34LLQQ7N24YXBM7LL62R7ONMZ3G6WZAAYPB5OYKOMJRN63"; // External CEX & DEX (USD base)

fn is_fx_symbol(env: &Env, s: &Symbol) -> bool {
    let eur = Symbol::new(env, "EUR");
    let gbp = Symbol::new(env, "GBP");
    let chf = Symbol::new(env, "CHF");
    let cad = Symbol::new(env, "CAD");
    let mxn = Symbol::new(env, "MXN");
    let ars = Symbol::new(env, "ARS");
    let brl = Symbol::new(env, "BRL");
    let thb = Symbol::new(env, "THB");
    let xau = Symbol::new(env, "XAU");
    *s == eur || *s == gbp || *s == chf || *s == cad || *s == mxn || *s == ars || *s == brl || *s == thb || *s == xau
}

fn is_cex_symbol(env: &Env, s: &Symbol) -> bool {
    let arr = [
        "BTC","ETH","USDT","XRP","SOL","USDC","ADA","AVAX","DOT","MATIC","LINK","DAI","ATOM","UNI","EURC"
    ];
    for sym in arr.iter() {
        if *s == Symbol::new(env, sym) { return true; }
    }
    false
}

fn is_supported_symbol(env: &Env, s: &Symbol) -> bool {
    if is_fx_symbol(env, s) { return true; }
    if is_cex_symbol(env, s) { return true; }
    stellar_token_address_for(env, s).is_some()
}

// Map select Stellar Pubnet asset symbols -> on-chain addresses (G... issuer or CA... token)
fn stellar_token_address_for(env: &Env, s: &Symbol) -> Option<Address> {
    // XLM example Soroban token contract address
    if *s == Symbol::new(env, "XLM") {
        return Some(Address::from_str(env, "CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA"));
    }
    // Provided issuer addresses (G...) for Stellar Pubnet assets
    if *s == Symbol::new(env, "AQUA") {
        return Some(Address::from_str(env, "GBNZILSTVQZ4R7IKQDGHYGY2QXL5QOFJYQMXPKWRRM5PAV7Y4M67AQUA"));
    }
    if *s == Symbol::new(env, "SSLX") {
        return Some(Address::from_str(env, "GBHFGY3ZNEJWLNO4LBUKLYOCEK4V7ENEBJGPRHHX7JU47GWHBREH37UR"));
    }
    if *s == Symbol::new(env, "yUSDC") {
        return Some(Address::from_str(env, "GDGTVWSM4MGS4T7Z6W4RPWOCHE2I6RDFCIFZGS3DOA63LWQTRNZNTTFF"));
    }
    if *s == Symbol::new(env, "BTCLN") {
        return Some(Address::from_str(env, "GDPKQ2TSNJOFSEE7XSUXPWRP27H6GFGLWD7JCHNEYYWQVGFA543EVBVT"));
    }
    if *s == Symbol::new(env, "EURC") {
        return Some(Address::from_str(env, "GDHU6WRG4IEQXM5NZ4BMPKOXHW76MZM4Y2IEMFDVXBSDP6SJY4ITNPP2"));
    }
    None
}

fn get_current_price(env: &Env, asset_symbol: Symbol) -> Option<u128> {
    // Prefer Stellar Pubnet oracle if we have a mapped token/issuer address
    if let Some(token_addr) = stellar_token_address_for(env, &asset_symbol) {
        let oracle_address = Address::from_str(env, REFLECTOR_ORACLE_STELLAR);
        let reflector_client = ReflectorClient::new(env, &oracle_address);
        let ticker = ReflectorAsset::Stellar(token_addr);
        return reflector_client.lastprice(&ticker).map(|d| d.price as u128);
    }

    // FX routing
    if is_fx_symbol(env, &asset_symbol) {
        let oracle_address = Address::from_str(env, REFLECTOR_ORACLE_FX);
        let reflector_client = ReflectorClient::new(env, &oracle_address);
        let ticker = ReflectorAsset::Other(asset_symbol);
        return reflector_client.lastprice(&ticker).map(|d| d.price as u128);
    }

    // External CEX/DEX routing (only for known supported tickers)
    if is_cex_symbol(env, &asset_symbol) {
        let oracle_address = Address::from_str(env, REFLECTOR_ORACLE_CEX);
        let reflector_client = ReflectorClient::new(env, &oracle_address);
        let ticker = ReflectorAsset::Other(asset_symbol);
        return reflector_client.lastprice(&ticker).map(|d| d.price as u128);
    }

    // Unsupported symbol
    None
}

fn kale_client(env: &Env) -> token::Client {
    let kale_asset = Address::from_str(env, KALE_ASSET);
    token::Client::new(env, &kale_asset)
}

fn get_total_shares(env: &Env) -> u128 { env.storage().instance().get(&DataKey::TotalShares).unwrap_or(0u128) }
fn set_total_shares(env: &Env, v: u128) { env.storage().instance().set(&DataKey::TotalShares, &v); }
fn get_lp_shares(env: &Env, lp: &Address) -> u128 { env.storage().instance().get(&DataKey::SharesByLP(lp.clone())).unwrap_or(0u128) }
fn set_lp_shares(env: &Env, lp: &Address, v: u128) { env.storage().instance().set(&DataKey::SharesByLP(lp.clone()), &v); }

fn apply_protocol_fee(env: &Env, amount: u128) -> u128 {
    let bps: u32 = env.storage().instance().get(&DataKey::ProtocolFeeBps).unwrap_or(0u32);
    if bps == 0 { return amount; }
    let fee = amount.saturating_mul(bps as u128) / 10_000u128;
    if fee > 0 {
        if let Some(treasury) = env.storage().instance().get::<DataKey, Address>(&DataKey::Treasury) {
            let kale = kale_client(env);
            kale.transfer(&env.current_contract_address(), &treasury, &(fee as i128));
        }
    }
    amount.saturating_sub(fee)
}

#[contractimpl]
impl InsuranceContractTrait for InsuranceContract {
    fn initialize_pool(env: Env) {
        env.storage().instance().set(&DataKey::PoolBalance, &0u128);
        env.storage().instance().set(&DataKey::PolicyCounter, &0u64);
        env.storage().instance().set(&DataKey::ClaimsPaid, &0u128);
        env.storage().instance().set(&DataKey::TotalCoverage, &0u128);
        env.storage().instance().set(&DataKey::Events, &Vec::<Symbol>::new(&env));
        env.storage().instance().set(&DataKey::GracePeriodDays, &7u32);
        env.storage().instance().set(&DataKey::MonthlyRenewalFee, &0u128);
        // LP + Fees
        env.storage().instance().set(&DataKey::TotalShares, &0u128);
        env.storage().instance().set(&DataKey::ProtocolFeeBps, &100u32); // default 1%
        let treasury = Address::from_str(&env, DEFAULT_TREASURY_G);
        env.storage().instance().set(&DataKey::Treasury, &treasury);
        // Governance
        env.storage().instance().set(&DataKey::ClaimCounter, &0u64);
        // Loyalty defaults: 6 months, 5% of premiums since last claim
        env.storage().instance().set(&DataKey::LoyaltyMonthsThreshold, &6u32);
        env.storage().instance().set(&DataKey::LoyaltyRewardBps, &500u32);
        // Flash claim default threshold
        env.storage().instance().set(&DataKey::FlashClaimThreshold, &1000u128);
    }

    fn create_monthly_policy(
        env: Env,
        buyer: Address,
        asset_symbol: Symbol,
        strike_price: u128,
        coverage_amount: u128,
        monthly_premium: u128,
    ) -> u64 {
        buyer.require_auth();

        let mut counter: u64 = env.storage().instance().get(&DataKey::PolicyCounter).unwrap_or(0);
        counter = counter.saturating_add(1);
        env.storage().instance().set(&DataKey::PolicyCounter, &counter);

        let _ = env.storage().instance().get::<DataKey, Vec<u64>>(&DataKey::PoliciesByBuyer(buyer.clone())).unwrap_or(Vec::<u64>::new(&env));

        let current_timestamp = env.ledger().timestamp();
        let next_payment_due = calculate_next_payment_due(&env, current_timestamp);
        let grace_period_end = next_payment_due + get_grace_period_seconds(&env);

        if !is_supported_symbol(&env, &asset_symbol) { panic!("Unsupported asset symbol"); }

        let mut policy = Policy {
            id: counter,
            buyer: buyer.clone(),
            asset_symbol: asset_symbol.clone(),
            strike_price,
            coverage_amount,
            monthly_premium,
            next_payment_due,
            grace_period_end,
            active: true,
            canceled: false,
            total_premiums_paid: 0,
            months_active: 0,
            last_payment_timestamp: 0,
            months_since_claim: 0,
            last_claim_timestamp: 0,
            loyalty_rewards_claimed: 0,
        };

        let kale = kale_client(&env);
        kale.transfer_from(&env.current_contract_address(), &buyer, &env.current_contract_address(), &(monthly_premium as i128));

        // Fee extraction -> treasury, net to pool
        let mut pool: u128 = env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0);
        let net = apply_protocol_fee(&env, monthly_premium);
        pool = pool.saturating_add(net);
        env.storage().instance().set(&DataKey::PoolBalance, &pool);

        let mut total_coverage: u128 = env.storage().instance().get(&DataKey::TotalCoverage).unwrap_or(0);
        total_coverage = total_coverage.saturating_add(coverage_amount);
        env.storage().instance().set(&DataKey::TotalCoverage, &total_coverage);

        // Update policy after first payment
        policy.total_premiums_paid = monthly_premium;
        policy.months_active = 1;
        policy.last_payment_timestamp = current_timestamp;
        env.storage().instance().set(&policy_key(&env, counter), &policy);

        // Record payment
        let payment_record = PaymentRecord { policy_id: counter, amount: monthly_premium, timestamp: current_timestamp, month: 1 };
        env.storage().instance().set(&DataKey::PaymentRecord(counter, 1), &payment_record);

        // Index under buyer
        let mut buyer_policies: Vec<u64> = env.storage().instance().get(&DataKey::PoliciesByBuyer(buyer.clone())).unwrap_or(Vec::<u64>::new(&env));
        buyer_policies.push_back(counter);
        env.storage().instance().set(&DataKey::PoliciesByBuyer(buyer.clone()), &buyer_policies);

        append_event(&env, Symbol::new(&env, "MonthlyPolicyCreated"));
        counter
    }

    fn pay_monthly_premium(env: Env, policy_id: u64, caller: Address) -> bool {
        caller.require_auth();
        let mut policy: Policy = env.storage().instance().get(&policy_key(&env, policy_id)).expect("Policy not found");
        if policy.buyer != caller { panic!("Only policy holder can pay premium"); }
        if !policy.active || policy.canceled { return false; }

        let current_timestamp = env.ledger().timestamp();
        if current_timestamp < policy.next_payment_due { panic!("Payment not due yet"); }
        if is_policy_expired(&env, &policy, current_timestamp) { panic!("Policy expired - cannot make payment"); }

        let kale = kale_client(&env);
        kale.transfer_from(&env.current_contract_address(), &caller, &env.current_contract_address(), &(policy.monthly_premium as i128));

        // Fee extraction -> treasury, net to pool
        let mut pool: u128 = env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0);
        let net = apply_protocol_fee(&env, policy.monthly_premium);
        pool = pool.saturating_add(net);
        env.storage().instance().set(&DataKey::PoolBalance, &pool);

        // Update policy
        policy.total_premiums_paid = policy.total_premiums_paid.saturating_add(policy.monthly_premium);
        policy.months_active = policy.months_active.saturating_add(1);
        policy.months_since_claim = policy.months_since_claim.saturating_add(1);
        policy.last_payment_timestamp = current_timestamp;
        policy.next_payment_due = calculate_next_payment_due(&env, current_timestamp);
        policy.grace_period_end = policy.next_payment_due + get_grace_period_seconds(&env);
        env.storage().instance().set(&policy_key(&env, policy_id), &policy);

        // Record payment
        let payment_record = PaymentRecord { policy_id, amount: policy.monthly_premium, timestamp: current_timestamp, month: policy.months_active };
        env.storage().instance().set(&DataKey::PaymentRecord(policy_id, policy.months_active), &payment_record);

        append_event(&env, Symbol::new(&env, "MonthlyPremiumPaid"));
        true
    }

    fn cancel_policy(env: Env, policy_id: u64, caller: Address) -> bool {
        caller.require_auth();
        let mut policy: Policy = env.storage().instance().get(&policy_key(&env, policy_id)).expect("Policy not found");
        if policy.buyer != caller { panic!("Only buyer can cancel"); }
        if !policy.active || policy.canceled { return false; }

        policy.active = false;
        policy.canceled = true;
        env.storage().instance().set(&policy_key(&env, policy_id), &policy);

        let mut total_coverage: u128 = env.storage().instance().get(&DataKey::TotalCoverage).unwrap_or(0);
        total_coverage = total_coverage.saturating_sub(policy.coverage_amount);
        env.storage().instance().set(&DataKey::TotalCoverage, &total_coverage);

        append_event(&env, Symbol::new(&env, "PolicyCanceled"));
        true
    }

    fn check_policy_status(env: Env, policy_id: u64, current_timestamp: u64) -> bool {
        let policy: Policy = env.storage().instance().get(&policy_key(&env, policy_id)).expect("Policy not found");
        if !policy.active || policy.canceled { return false; }
        if is_policy_expired(&env, &policy, current_timestamp) {
            let mut expired_policy = policy.clone();
            expired_policy.active = false;
            env.storage().instance().set(&policy_key(&env, policy_id), &expired_policy);
            let mut total_coverage: u128 = env.storage().instance().get(&DataKey::TotalCoverage).unwrap_or(0);
            total_coverage = total_coverage.saturating_sub(policy.coverage_amount);
            env.storage().instance().set(&DataKey::TotalCoverage, &total_coverage);
            append_event(&env, Symbol::new(&env, "PolicyExpired"));
            return false;
        }
        true
    }

    fn process_monthly_renewals(env: Env, current_timestamp: u64) -> u32 {
        let counter: u64 = env.storage().instance().get(&DataKey::PolicyCounter).unwrap_or(0);
        let mut expired_count = 0u32;
        for i in 1..=counter {
            if let Some(policy) = env.storage().instance().get::<DataKey, Policy>(&policy_key(&env, i)) {
                if policy.active && !policy.canceled {
                    if is_policy_expired(&env, &policy, current_timestamp) {
                        let mut expired_policy = policy.clone();
                        expired_policy.active = false;
                        env.storage().instance().set(&policy_key(&env, i), &expired_policy);
                        let mut total_coverage: u128 = env.storage().instance().get(&DataKey::TotalCoverage).unwrap_or(0);
                        total_coverage = total_coverage.saturating_sub(policy.coverage_amount);
                        env.storage().instance().set(&DataKey::TotalCoverage, &total_coverage);
                        expired_count = expired_count.saturating_add(1);
                        append_event(&env, Symbol::new(&env, "PolicyExpired"));
                    }
                }
            }
        }
        expired_count
    }

    fn check_and_payout(env: Env, policy_id: u64, current_unix_timestamp: u64) -> bool {
        let mut policy: Policy = env.storage().instance().get(&policy_key(&env, policy_id)).expect("Policy not found");
        if !policy.active || policy.canceled { return false; }
        if is_policy_expired(&env, &policy, current_unix_timestamp) {
            policy.active = false;
            env.storage().instance().set(&policy_key(&env, policy_id), &policy);
            let mut total_coverage: u128 = env.storage().instance().get(&DataKey::TotalCoverage).unwrap_or(0);
            total_coverage = total_coverage.saturating_sub(policy.coverage_amount);
            env.storage().instance().set(&DataKey::TotalCoverage, &total_coverage);
            append_event(&env, Symbol::new(&env, "PolicyExpired"));
            return false;
        }
        if let Some(current_price) = get_current_price(&env, policy.asset_symbol.clone()) {
            // Oracles use 14 decimals. Strike price expected pre-scaled by UI to 10^14.
            if current_price < policy.strike_price {
                let kale = kale_client(&env);
                let mut pool: u128 = env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0);
                if pool < policy.coverage_amount { panic!("No KALE in pool"); }
                kale.transfer(&env.current_contract_address(), &policy.buyer, &(policy.coverage_amount as i128));
                pool = pool.saturating_sub(policy.coverage_amount);
                env.storage().instance().set(&DataKey::PoolBalance, &pool);
                policy.active = false;
                policy.months_since_claim = 0;
                policy.last_claim_timestamp = current_unix_timestamp;
                env.storage().instance().set(&policy_key(&env, policy_id), &policy);
                let mut claims_paid: u128 = env.storage().instance().get(&DataKey::ClaimsPaid).unwrap_or(0);
                claims_paid = claims_paid.saturating_add(policy.coverage_amount);
                env.storage().instance().set(&DataKey::ClaimsPaid, &claims_paid);
                append_event(&env, Symbol::new(&env, "ClaimPaid"));
                return true;
            }
        }
        false
    }

    fn add_to_pool(env: Env, funder: Address, amount: u128) {
        funder.require_auth();
        let kale = kale_client(&env);
        kale.transfer_from(&env.current_contract_address(), &funder, &env.current_contract_address(), &(amount as i128));

        // LP shares minting
        let mut pool: u128 = env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0);
        let mut total_shares = get_total_shares(&env);
        let shares_minted = if total_shares == 0 || pool == 0 { amount } else { amount.saturating_mul(total_shares) / pool };
        let mut lp_sh = get_lp_shares(&env, &funder);
        lp_sh = lp_sh.saturating_add(shares_minted);
        total_shares = total_shares.saturating_add(shares_minted);
        set_lp_shares(&env, &funder, lp_sh);
        set_total_shares(&env, total_shares);

        // Pool increases by full deposit
        pool = pool.saturating_add(amount);
        env.storage().instance().set(&DataKey::PoolBalance, &pool);
        append_event(&env, Symbol::new(&env, "PoolFunded"));
    }

    fn withdraw_from_pool(env: Env, lp: Address, shares: u128) -> u128 {
        lp.require_auth();
        if shares == 0 { return 0; }
        let mut total_shares = get_total_shares(&env);
        if total_shares == 0 { return 0; }
        let mut lp_sh = get_lp_shares(&env, &lp);
        if shares > lp_sh { panic!("Insufficient shares"); }
        let mut pool: u128 = env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0);
        if pool == 0 { return 0; }
        let amount_out = shares.saturating_mul(pool) / total_shares;
        lp_sh = lp_sh.saturating_sub(shares);
        total_shares = total_shares.saturating_sub(shares);
        pool = pool.saturating_sub(amount_out);
        set_lp_shares(&env, &lp, lp_sh);
        set_total_shares(&env, total_shares);
        env.storage().instance().set(&DataKey::PoolBalance, &pool);
        let kale = kale_client(&env);
        kale.transfer(&env.current_contract_address(), &lp, &(amount_out as i128));
        append_event(&env, Symbol::new(&env, "LPWithdraw"));
        amount_out
    }

    fn set_grace_period(env: Env, admin: Address, days: u32) {
        admin.require_auth();
        env.storage().instance().set(&DataKey::GracePeriodDays, &days);
        append_event(&env, Symbol::new(&env, "GracePeriodUpdated"));
    }

    fn set_monthly_renewal_fee(env: Env, admin: Address, fee: u128) {
        admin.require_auth();
        env.storage().instance().set(&DataKey::MonthlyRenewalFee, &fee);
        append_event(&env, Symbol::new(&env, "RenewalFeeUpdated"));
    }

    fn set_protocol_fee_bps(env: Env, admin: Address, bps: u32) {
        admin.require_auth();
        if bps > 10_000 { panic!("bps too high"); }
        env.storage().instance().set(&DataKey::ProtocolFeeBps, &bps);
        append_event(&env, Symbol::new(&env, "ProtocolFeeUpdated"));
    }

    fn set_treasury(env: Env, admin: Address, treasury: Address) {
        admin.require_auth();
        env.storage().instance().set(&DataKey::Treasury, &treasury);
        append_event(&env, Symbol::new(&env, "TreasuryUpdated"));
    }

    fn claim_loyalty_rewards(env: Env, policy_id: u64, claimant: Address) -> u128 {
        claimant.require_auth();
        let mut policy: Policy = env.storage().instance().get(&policy_key(&env, policy_id)).expect("Policy not found");
        if policy.buyer != claimant { panic!("Only policy holder can claim loyalty rewards"); }
        if !policy.active || policy.canceled { return 0; }
        let threshold: u32 = env.storage().instance().get(&DataKey::LoyaltyMonthsThreshold).unwrap_or(6u32);
        if policy.months_since_claim < threshold { panic!("Not enough claim-free months"); }
        let bps: u32 = env.storage().instance().get(&DataKey::LoyaltyRewardBps).unwrap_or(500u32);
        let base = policy.total_premiums_paid; // since contract start; simple model
        let reward = base.saturating_mul(bps as u128) / 10_000u128;
        let mut pool: u128 = env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0);
        if reward == 0 || pool < reward { panic!("Insufficient pool for loyalty reward"); }
        let kale = kale_client(&env);
        kale.transfer(&env.current_contract_address(), &claimant, &(reward as i128));
        pool = pool.saturating_sub(reward);
        env.storage().instance().set(&DataKey::PoolBalance, &pool);
        policy.loyalty_rewards_claimed = policy.loyalty_rewards_claimed.saturating_add(reward);
        policy.months_since_claim = 0; // reset after reward
        env.storage().instance().set(&policy_key(&env, policy_id), &policy);
        append_event(&env, Symbol::new(&env, "LoyaltyRewardClaimed"));
        reward
    }

    fn submit_claim_for_vote(env: Env, policy_id: u64, claimant: Address) -> u64 {
        claimant.require_auth();
        let policy: Policy = env.storage().instance().get(&policy_key(&env, policy_id)).expect("Policy not found");
        if policy.buyer != claimant { panic!("Only policy holder can submit claim"); }
        if !policy.active || policy.canceled { panic!("Policy inactive"); }
        let mut cc: u64 = env.storage().instance().get(&DataKey::ClaimCounter).unwrap_or(0);
        cc = cc.saturating_add(1);
        let proposal = ClaimProposal { id: cc, policy_id, claimant: claimant.clone(), yes_votes: 0, no_votes: 0, start_ts: env.ledger().timestamp(), executed: false };
        env.storage().instance().set(&DataKey::Claim(cc), &proposal);
        // empty votes map
        let votes: Map<Address, bool> = Map::new(&env);
        env.storage().instance().set(&DataKey::ClaimVotes(cc), &votes);
        env.storage().instance().set(&DataKey::ClaimCounter, &cc);
        append_event(&env, Symbol::new(&env, "ClaimSubmittedForVote"));
        cc
    }

    fn vote_on_claim(env: Env, claim_id: u64, voter: Address, support: bool) -> bool {
        voter.require_auth();
        let mut proposal: ClaimProposal = env.storage().instance().get(&DataKey::Claim(claim_id)).expect("Claim not found");
        if proposal.executed { panic!("Already executed"); }
        let mut votes: Map<Address, bool> = env.storage().instance().get(&DataKey::ClaimVotes(claim_id)).unwrap_or(Map::new(&env));
        if votes.contains_key(voter.clone()) { panic!("Already voted"); }
        votes.set(voter.clone(), support);
        env.storage().instance().set(&DataKey::ClaimVotes(claim_id), &votes);
        if support { proposal.yes_votes = proposal.yes_votes.saturating_add(1); } else { proposal.no_votes = proposal.no_votes.saturating_add(1); }
        env.storage().instance().set(&DataKey::Claim(claim_id), &proposal);
        append_event(&env, Symbol::new(&env, "ClaimVoteRecorded"));
        true
    }

    fn finalize_claim_vote(env: Env, claim_id: u64) -> bool {
        let mut proposal: ClaimProposal = env.storage().instance().get(&DataKey::Claim(claim_id)).expect("Claim not found");
        if proposal.executed { return false; }
        // Simple rule: at least 3 votes and majority yes
        let total_votes = proposal.yes_votes.saturating_add(proposal.no_votes);
        if total_votes < 3 { panic!("Quorum not met"); }
        let approve = proposal.yes_votes > proposal.no_votes;
        if approve {
            // perform payout = policy.coverage_amount (capped by pool)
            let mut policy: Policy = env.storage().instance().get(&policy_key(&env, proposal.policy_id)).expect("Policy not found");
            if !policy.active || policy.canceled { panic!("Policy inactive"); }
            let mut pool: u128 = env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0);
            if pool < policy.coverage_amount { panic!("No KALE in pool"); }
            let kale = kale_client(&env);
            kale.transfer(&env.current_contract_address(), &policy.buyer, &(policy.coverage_amount as i128));
            pool = pool.saturating_sub(policy.coverage_amount);
            env.storage().instance().set(&DataKey::PoolBalance, &pool);
            policy.active = false;
            policy.months_since_claim = 0;
            policy.last_claim_timestamp = env.ledger().timestamp();
            env.storage().instance().set(&policy_key(&env, proposal.policy_id), &policy);
            let mut claims_paid: u128 = env.storage().instance().get(&DataKey::ClaimsPaid).unwrap_or(0);
            claims_paid = claims_paid.saturating_add(policy.coverage_amount);
            env.storage().instance().set(&DataKey::ClaimsPaid, &claims_paid);
            append_event(&env, Symbol::new(&env, "ClaimPaidViaVote"));
        }
        proposal.executed = true;
        env.storage().instance().set(&DataKey::Claim(claim_id), &proposal);
        true
    }

    fn adjust_premium(env: Env, policy_id: u64, new_premium: u128, admin: Address) {
        admin.require_auth();
        let mut policy: Policy = env.storage().instance().get(&policy_key(&env, policy_id)).expect("Policy not found");
        policy.monthly_premium = new_premium;
        env.storage().instance().set(&policy_key(&env, policy_id), &policy);
        append_event(&env, Symbol::new(&env, "PremiumAdjusted"));
    }

    fn flash_claim(env: Env, policy_id: u64, claimant: Address, claim_amount: u128) -> bool {
        claimant.require_auth();
        let mut policy: Policy = env.storage().instance().get(&policy_key(&env, policy_id)).expect("Policy not found");
        if policy.buyer != claimant { panic!("Only policy holder can claim"); }
        if !policy.active || policy.canceled { return false; }
        let thr: u128 = env.storage().instance().get(&DataKey::FlashClaimThreshold).unwrap_or(1000u128);
        if claim_amount > thr { panic!("Over flash claim threshold"); }
        // Basic validation: strike breached now
        if let Some(current_price) = get_current_price(&env, policy.asset_symbol.clone()) {
            if current_price >= policy.strike_price { panic!("No trigger"); }
        } else { panic!("No oracle price"); }
        // Pay
        let mut pool: u128 = env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0);
        if pool < claim_amount { panic!("No KALE in pool"); }
        let kale = kale_client(&env);
        kale.transfer(&env.current_contract_address(), &claimant, &(claim_amount as i128));
        pool = pool.saturating_sub(claim_amount);
        env.storage().instance().set(&DataKey::PoolBalance, &pool);
        // Update policy but keep active (small claim)
        policy.months_since_claim = 0;
        policy.last_claim_timestamp = env.ledger().timestamp();
        env.storage().instance().set(&policy_key(&env, policy_id), &policy);
        let mut claims_paid: u128 = env.storage().instance().get(&DataKey::ClaimsPaid).unwrap_or(0);
        claims_paid = claims_paid.saturating_add(claim_amount);
        env.storage().instance().set(&DataKey::ClaimsPaid, &claims_paid);
        append_event(&env, Symbol::new(&env, "FlashClaimPaid"));
        true
    }

    fn get_pool_risk_score(env: Env) -> u128 {
        let pool: u128 = env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0);
        let cov: u128 = env.storage().instance().get(&DataKey::TotalCoverage).unwrap_or(0);
        let claims: u128 = env.storage().instance().get(&DataKey::ClaimsPaid).unwrap_or(0);
        let util = if cov > 0 { (claims.saturating_mul(100_000) / cov) } else { 0 }; // basis points
        // If we can get a price for a canonical asset (e.g., XLM), include a basic shock factor
        let shock = 0u128; // omitted due to lack of price history
        util.saturating_add(shock)
    }

    fn get_policy(env: Env, policy_id: u64) -> Policy {
       env.storage().instance().get(&policy_key(&env, policy_id)).expect("Policy not found")
    }

    fn total_coverage(env: Env) -> u128 { env.storage().instance().get(&DataKey::TotalCoverage).unwrap_or(0) }
    fn pool_balance(env: Env) -> u128 { env.storage().instance().get(&DataKey::PoolBalance).unwrap_or(0) }
    fn claims_paid(env: Env) -> u128 { env.storage().instance().get(&DataKey::ClaimsPaid).unwrap_or(0) }

    fn active_policy_count(env: Env) -> u64 {
        let counter: u64 = env.storage().instance().get(&DataKey::PolicyCounter).unwrap_or(0);
        let mut count: u64 = 0;
        for i in 1..=counter {
            if let Some(policy) = env.storage().instance().get::<DataKey, Policy>(&policy_key(&env, i)) {
                if policy.active && !policy.canceled { count = count.saturating_add(1); }
            }
        }
        count
    }

    fn get_events(env: Env) -> Vec<Symbol> { env.storage().instance().get(&DataKey::Events).unwrap_or(Vec::<Symbol>::new(&env)) }

    fn get_payment_history(env: Env, policy_id: u64) -> Vec<PaymentRecord> {
        let policy: Policy = env.storage().instance().get(&policy_key(&env, policy_id)).expect("Policy not found");
        let mut payments = Vec::<PaymentRecord>::new(&env);
        for month in 1..=policy.months_active {
            if let Some(payment) = env.storage().instance().get::<DataKey, PaymentRecord>(&DataKey::PaymentRecord(policy_id, month)) {
                payments.push_back(payment);
            }
        }
        payments
    }

    fn get_policies_by_buyer(env: Env, buyer: Address) -> Vec<u64> { env.storage().instance().get(&DataKey::PoliciesByBuyer(buyer)).unwrap_or(Vec::<u64>::new(&env)) }
    fn policy_counter(env: Env) -> u64 { env.storage().instance().get(&DataKey::PolicyCounter).unwrap_or(0) }
    fn total_shares(env: Env) -> u128 { get_total_shares(&env) }
    fn lp_shares_of(env: Env, lp: Address) -> u128 { get_lp_shares(&env, &lp) }
}
