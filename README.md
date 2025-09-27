<p align="center">
	<img src="./public/logo.png" alt="KALE Shield" width="96" />
</p>

<h1 align="center">KALE Shield: Revolutionizing Crypto Risk Management</h1>

<p align="center">
	Shield your crypto from losses instantly and effortlessly with Kale Shield
</p>

<p align="center">
	<a href="https://kale-shield.vercel.app/"><img alt="Vercel" src="https://img.shields.io/badge/Deployed_on-Vercel-000?logo=vercel"></a>
	<img alt="Next.js" src="https://img.shields.io/badge/Next.js-14-black?logo=nextdotjs">
	<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white">
	<img alt="pnpm" src="https://img.shields.io/badge/pnpm-10-F69220?logo=pnpm&logoColor=white">
	<img alt="Stellar SDK" src="https://img.shields.io/badge/Stellar_SDK-latest-7D00FF?logo=stellar">
	<img alt="Recharts" src="https://img.shields.io/badge/Recharts-latest-888">
</p>

---

## Table of Contents

- Overview
- Key Capabilities
- Architecture
- Getting Started (Quick)
- Troubleshooting
- Roadmap

---

## Overview

Kale Shield is a decentralized insurance platform built on the Stellar network using Soroban smart contracts. It offers automated, on-chain insurance coverage to protect crypto investors from market volatility, rug pulls, and exploits. Powered by the KALE token’s community staking model and Reflector’s decentralized price oracles, Kale Shield delivers transparent, instant, and trustless protection for assets 

---

## KALE Platform — Complete System Overview

### Core Concept
Decentralized crypto insurance that protects users from token crashes and rug pulls via community‑governed insurance pools.


https://github.com/user-attachments/assets/af6b00aa-bee0-492a-a071-7f20c5cf2457


## Contract

https://stellar.expert/explorer/testnet/contract/CC7CUFIHMEGOX5M6SZFFGZNJEIBU24GOTJYQA3OMBBKUCUV3PKJX53ZO



### System Components

1) Insurance Layer (TIC — Token Insurance Coverage)
- Premium Payments: Users pay monthly premiums to stay covered
- Strike Price Policy: Users choose a minimum acceptable token price
- Oracle Monitoring: Real‑time price tracking (Reflector/price oracles)
- Claim Triggers: Coverage activates automatically when strike is hit
- Loss Coverage: User losses are compensated from insurance pools

2) Liquidity Pool System
- Multi‑Pool Architecture: Separate pools for different tokens/risks
- Liquidity Providers: Deposit KALE to back coverage and earn yield
- Staking Rewards: Providers receive rewards for participation
- Risk Distribution: Diversified pools spread risk platform‑wide

3) Governance Framework
- Token‑Based Voting: KALE holders vote on key decisions
- Parameter Control: Community sets rates, policies, and allocations
- Upgrade Decisions: Democratic evolution of platform features
- Risk Management: Collective oversight of insurance parameters

4) Anti‑Fraud Protection
- Flash Claims System: Rapid but secure claim evaluation
- Validation Mechanisms: Automated checks for legitimate claims
- Oracle Integration: Defends against price manipulation
- Community Oversight: Governance review for suspicious activity

5) Tokenomics & Sustainability
- KALE Token: Native currency powering the platform
- Farming/Harvest: Token generation to sustain the ecosystem
- Yield Distribution: Interest paid to liquidity providers
- Platform Fees: Revenue from premiums and transactions

### Revenue Streams
- Premium Collection: Monthly payments from insured users
- Transaction Fees: Usage fees across platform operations
- Yield Farming: Token generation and distribution

### Stakeholder Benefits

Insurance Buyers
- Protection from major token losses and rug pulls
- Affordable monthly premiums with predictable coverage

Liquidity Providers
- Interest earnings on deposited KALE
- Staking rewards and governance rights

Platform
- Premium revenue and fee income
- Sustainable token economy via harvest/farming

### Operational Flow
1. User purchases an insurance policy with monthly premiums
2. Premiums flow into the designated insurance pools
3. Liquidity providers stake KALE for yield and governance
4. Oracle(s) continuously monitor token prices
5. Claims trigger automatically when strike prices are hit
6. Flash system validates and processes claims
7. Governance oversees and adjusts system parameters
8. Harvest function sustains the token economy

### Risk Management
- Oracle Reliability: Multiple feeds and validation strategies
- Pool Diversification: Spread risk across multi‑asset pools
- Fraud Prevention: Multi‑layer claim verification and audits
- Community Oversight: Decentralized governance and transparency
- Capital Reserves: Adequate pool funding for claim solvency

---

## AI Capabilities (Built‑in)
- Real‑Time Market Intelligence: Live price, 24h prediction, and confidence levels
- Trend Classification: Bullish/bearish/neutral identification
- Risk Scoring: Combines system alerts, price behavior, and volatility signals
- Market Factors: Human‑readable momentum, volatility, and volume context
- Gapless Forecasting: AI prediction starts from the latest actual price (no chart gaps)
- Multi‑Asset View: Quick switcher across XLM, BTC, ETH, AQUA, and USDC
- System‑Aware: Confidence and signals adapt to system health and alerts

What this means: Users get actionable insights, smooth visualizations, and transparent reasoning behind risk and prediction outputs—all directly in the dashboard.

---

## Key Capabilities

### Core Insurance
- Automated policy monitoring and instant payout checks
- On‑chain interactions on Stellar with transparent execution
- Real‑time system alerts mapped to policy and market events

### AI Intelligence
- Real‑time price, 24h prediction, confidence, and trend classification
- Risk scoring that blends system alerts and market context
- Market factors: momentum, volatility, and volume descriptors
- Gapless forecasting: AI predictions continue from the latest actual point (no visual gaps)

### Dashboard & UX
- AI Analytics page with:
	- Asset switcher cards (XLM, BTC, ETH, AQUA, USDC) with subtle animations
	- Real‑time line chart (actual vs predicted) with a seamless join
	- Risk, confidence, trend, and signals tabs
- System health panel: uptime, pool health, AI accuracy, relayer success rate
- Risk distribution and pool analytics visualizations
- Wallet integration (Freighter / Stellar Wallets Kit)
- Dark theme and accessible components

---

## Architecture

```mermaid
flowchart TD
    subgraph FRONTEND["🌐 Frontend Layer"]
        UI["💻 Web Interface"]
        MOBILE["📱 Mobile App"]
        WALLET["🔐 Wallet Connect"]
        API["🚪 API Gateway"]
    end

    subgraph MIDDLEWARE["⚡ Middleware"]
        AUTH["🔑 Authentication"]
        RATE["🛡️ Rate Limiter"]
        CACHE["⚡ Cache Layer"]
        QUEUE["📨 Message Queue"]
    end

    subgraph INSURANCE["🛡️ Insurance Engine"]
        PREMIUM["💳 Premium Engine"]
        POLICY["📋 Policy Manager"]
        COVERAGE["🏥 Coverage Calculator"]
        UNDERWRITE["📊 Underwriting"]
    end

    subgraph POOLS["🏊 Liquidity System"]
        MULTI_POOL["🔄 Pool Manager"]
        STAKING["📈 Staking Engine"]
        YIELD["🌱 Yield Calculator"]
        REBALANCE["⚖️ Auto Rebalancer"]
    end

    subgraph ORACLE["🔮 Oracle Network"]
        PRICE_FEED["📊 Price Aggregator"]
        TRIGGER["⚡ Event Triggers"]
        VALIDATOR["✅ Data Validator"]
        CONSENSUS["🤝 Consensus Engine"]
    end

    subgraph AI["🧠 AI Intelligence Hub"]
        RISK_AI["🎯 Risk Assessment"]
        FRAUD_AI["🔍 Fraud Detection"]
        PREDICT["📈 Price Prediction"]
        SENTIMENT["💭 Sentiment AI"]
        ANOMALY["🚨 Anomaly Detection"]
        PATTERN["🔄 Pattern Recognition"]
    end

    subgraph CLAIMS["💰 Claims Processing"]
        VALIDATION["✅ Claim Validator"]
        FLASH["⚡ Flash Processing"]
        PAYOUT["💸 Payout Engine"]
        DISPUTE["⚖️ Dispute Handler"]
    end

    subgraph GOVERNANCE["🗳️ DAO Governance"]
        VOTING["🗳️ Voting System"]
        PROPOSAL["📝 Proposals"]
        PARAMS["⚙️ Parameter Control"]
        TREASURY["🏛️ Treasury"]
    end

    subgraph TOKEN["🪙 Token Economics"]
        MINT["🏭 Token Minting"]
        BURN["🔥 Token Burning"]
        REWARDS["💎 Reward Engine"]
        FEES["💰 Fee Collector"]
    end

    subgraph BLOCKCHAIN["⛓️ Smart Contracts"]
        INSURANCE_SC["🛡️ Insurance Contract"]
        POOL_SC["🏊 Pool Contract"]
        GOV_SC["🏛️ Governance Contract"]
        TOKEN_SC["🪙 Token Contract"]
    end

    subgraph DATA["💾 Data Infrastructure"]
        POSTGRES[("🐘 PostgreSQL")]
        REDIS[("⚡ Redis Cache")]
        INFLUX[("📈 InfluxDB")]
        IPFS["🌐 IPFS Storage"]
    end

    subgraph EXTERNAL["🔌 External Services"]
        CHAINLINK["🔗 Chainlink"]
        COINGECKO["🦎 CoinGecko"]
        NOTIFICATIONS["📧 Notifications"]
        MONITORING["📊 Monitoring"]
    end

    %% Complex interconnections
    UI --> API
    MOBILE --> API
    WALLET --> AUTH
    API --> RATE
    AUTH --> CACHE
    RATE --> QUEUE
    
    QUEUE --> PREMIUM
    CACHE --> POLICY
    API --> COVERAGE
    AUTH --> UNDERWRITE
    
    PREMIUM --> MULTI_POOL
    POLICY --> STAKING
    COVERAGE --> YIELD
    UNDERWRITE --> REBALANCE
    
    MULTI_POOL --> PRICE_FEED
    STAKING --> TRIGGER
    YIELD --> VALIDATOR
    REBALANCE --> CONSENSUS
    
    PRICE_FEED --> RISK_AI
    TRIGGER --> FRAUD_AI
    VALIDATOR --> PREDICT
    CONSENSUS --> SENTIMENT
    RISK_AI --> ANOMALY
    FRAUD_AI --> PATTERN
    
    PREDICT --> VALIDATION
    SENTIMENT --> FLASH
    ANOMALY --> PAYOUT
    PATTERN --> DISPUTE
    
    VALIDATION --> VOTING
    FLASH --> PROPOSAL
    PAYOUT --> PARAMS
    DISPUTE --> TREASURY
    
    VOTING --> MINT
    PROPOSAL --> BURN
    PARAMS --> REWARDS
    TREASURY --> FEES
    
    MINT --> INSURANCE_SC
    BURN --> POOL_SC
    REWARDS --> GOV_SC
    FEES --> TOKEN_SC
    
    %% Data layer connections
    INSURANCE_SC --> POSTGRES
    POOL_SC --> REDIS
    GOV_SC --> INFLUX
    TOKEN_SC --> IPFS
    
    %% External connections
    CONSENSUS --> CHAINLINK
    PREDICT --> COINGECKO
    DISPUTE --> NOTIFICATIONS
    TREASURY --> MONITORING
    
    %% Cross-layer connections
    AI -.-> CLAIMS
    ORACLE -.-> GOVERNANCE
    POOLS -.-> TOKEN
    BLOCKCHAIN -.-> DATA

    classDef frontend fill:#e1f5fe,stroke:#0277bd,stroke-width:2px
    classDef middleware fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef insurance fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    classDef pools fill:#e8f5e8,stroke:#2e7d32,stroke-width:2px
    classDef oracle fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef ai fill:#e0f2f1,stroke:#00695c,stroke-width:2px
    classDef claims fill:#fff8e1,stroke:#f57f17,stroke-width:2px
    classDef governance fill:#f1f8e9,stroke:#558b2f,stroke-width:2px
    classDef token fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef blockchain fill:#fff3e0,stroke:#5d4037,stroke-width:2px
    classDef data fill:#fafafa,stroke:#424242,stroke-width:2px
    classDef external fill:#f9fbe7,stroke:#827717,stroke-width:2px

    class UI,MOBILE,WALLET,API frontend
    class AUTH,RATE,CACHE,QUEUE middleware
    class PREMIUM,POLICY,COVERAGE,UNDERWRITE insurance
    class MULTI_POOL,STAKING,YIELD,REBALANCE pools
    class PRICE_FEED,TRIGGER,VALIDATOR,CONSENSUS oracle
    class RISK_AI,FRAUD_AI,PREDICT,SENTIMENT,ANOMALY,PATTERN ai
    class VALIDATION,FLASH,PAYOUT,DISPUTE claims
    class VOTING,PROPOSAL,PARAMS,TREASURY governance
    class MINT,BURN,REWARDS,FEES token
    class INSURANCE_SC,POOL_SC,GOV_SC,TOKEN_SC blockchain
    class POSTGRES,REDIS,INFLUX,IPFS data
    class CHAINLINK,COINGECKO,NOTIFICATIONS,MONITORING external
```

How it maps to the code (contract highlights):
- Policies and pool are managed in `InsuranceContract` (`kale-contract/contracts/hello-world/src/lib.rs`).
- Oracle integration: `check_and_payout` calls `get_current_price` via Reflector Oracle to compare against a policy’s `strike_price`.
- Token flows (KALE asset):
	- First premium on `create_monthly_policy` and subsequent `pay_monthly_premium` are collected with `token::Client::transfer_from` into the pool balance.
	- `add_to_pool` also uses `transfer_from` for LP funding; payouts use `transfer` to the policy buyer.
- Lifecycle management:
	- Monthly schedule tracked with `next_payment_due`, `grace_period_end`, and `months_active`.
	- `process_monthly_renewals` and `check_policy_status` expire policies past grace.
	- `get_payment_history`, `get_policies_by_buyer`, `active_policy_count` expose state for the UI.

How it works end‑to‑end:
- UI calls the Service layer for live status and AI analytics; wallet connects users to sign approvals when needed.
- Contract Service bridges the UI to Soroban via RPC to create policies, collect premiums, fund the pool, and query state.
- Relayer (off‑chain) periodically triggers `process_monthly_renewals` and `check_and_payout` to evaluate claims from oracle prices.
- On‑chain, `InsuranceContract` reads Reflector Oracle prices and moves KALE tokens for premiums and payouts, keeping balances and events on‑chain.

---

<!-- Project structure intentionally omitted to focus on product functionality. -->

---

## Getting Started (Quick)

- Install dependencies and run the web app.
- Choose either integrated run (single process) or standalone system + UI.

Integrated (one terminal):
```bash
pnpm install
pnpm dev
```

Standalone (two terminals):
```bash
# A: start the intelligent system
pnpm system:start

# B: start the web app
pnpm dev
```

---

---

## Socials

Follow us on X (Twitter):

- X: https://x.com/KaleShield

---

## Troubleshooting

See `TROUBLESHOOTING.md` for common issues (environment, wallet, network).

---

Made with ❤️ for the Stellar ecosystem.
