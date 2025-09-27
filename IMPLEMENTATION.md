# KALE Shield dApp Implementation

## Overview
This document outlines the complete implementation of the KALE Shield decentralized insurance platform, integrating the Stellar Soroban smart contract with a Next.js frontend.

## Architecture

### Smart Contract Integration
- **Contract Bindings**: Located in `lib/bindings/` - Auto-generated TypeScript bindings for the Soroban smart contract
- **Contract Service**: `lib/contract-service.ts` - Service layer that handles all smart contract interactions
- **Contract Provider**: `components/contract/contract-provider.tsx` - React context for managing contract state

### Wallet Integration
- **Wallet Provider**: `components/wallet/wallet-provider.tsx` - Manages Stellar wallet connections using StellarWalletsKit
- **Wallet Button**: `components/wallet/wallet-button.tsx` - UI component for wallet connection/disconnection

## Key Features Implemented

### 1. Dashboard Overview Cards
- **Total Coverage**: Real-time data from `total_coverage()` contract call
- **Active Policies**: Count of user's active policies
- **Pool Balance**: Current KALE token balance in insurance pool from `pool_balance()`
- **Claims Paid**: Total claims paid out from `claims_paid()`

### 2. My Policies Tab
- **Dynamic Policy List**: Fetches user policies using `get_policy()` for each policy ID
- **Policy Status**: Calculates status (Active, Expiring Soon, Expired, Canceled) based on timestamps
- **Interactive Actions**:
  - **Check Claim**: Calls `check_and_payout()` to evaluate and process claims
  - **Cancel Policy**: Calls `cancel_policy()` to cancel active policies
  - **Renew Policy**: Calls `pay_monthly_premium()` to extend coverage

### 3. Buy Insurance Tab
- **Policy Creation Form**: Collects asset symbol, strike price, coverage amount, and monthly premium
- **Real-time Summary**: Shows coverage ratio and policy details as user types
- **Purchase Policy**: Calls `create_monthly_policy()` to create new insurance policies

### 4. Pool Stats Tab
- **Pool Statistics**: Real-time pool balance, available liquidity, and utilization rate
- **Add Liquidity**: Calls `add_to_pool()` to contribute KALE tokens to the insurance pool

## Contract Function Mapping

| UI Component | Contract Function | Description |
|--------------|------------------|-------------|
| Total Coverage Card | `total_coverage()` | Sum of all active policies' coverage amounts |
| Active Policies Card | `active_policy_count()` | Count of all active policies |
| Pool Balance Card | `pool_balance()` | Total KALE tokens in insurance pool |
| Claims Paid Card | `claims_paid()` | Total KALE paid out for claims |
| Policy Table | `get_policy(policy_id)` | Fetch individual policy details |
| Check Claim Button | `check_and_payout(policy_id, timestamp)` | Evaluate and process claims |
| Cancel Button | `cancel_policy(policy_id, caller)` | Cancel user policy |
| Renew Button | `pay_monthly_premium(policy_id, caller)` | Pay monthly premium |
| Purchase Policy | `create_monthly_policy(...)` | Create new insurance policy |
| Add Liquidity | `add_to_pool(funder, amount)` | Add funds to insurance pool |

## Technical Implementation Details

### Error Handling
- Comprehensive error handling for all contract interactions
- User-friendly error messages displayed in the UI
- Loading states for all async operations

### State Management
- React Context for global state management
- Automatic data refresh after successful transactions
- Persistent wallet connection using localStorage

### Type Safety
- Full TypeScript integration with auto-generated contract types
- Proper type definitions for all data structures
- Runtime type validation for contract responses

### User Experience
- Real-time data updates
- Loading indicators for all operations
- Responsive design for mobile and desktop
- Clear status indicators for policies
- Form validation and user feedback

## Network Configuration
- **Network**: Stellar Soroban Testnet
- **Contract ID**: `CC6XBXXHTADF3J3DOPW7PGIQQTPY66HPHN3ZJPRQDFDL75LO44ICPCBN`
- **RPC URL**: `https://soroban-testnet.stellar.org`

## Supported Wallets
- Freighter (Primary)
- xBull (Fallback)
- Extensible to support additional Stellar wallets

## Development Setup

1. **Install Dependencies**:
   \`\`\`bash
   npm install
   \`\`\`

2. **Build Contract Bindings**:
   \`\`\`bash
   cd lib/bindings && npm run build
   \`\`\`

3. **Start Development Server**:
   \`\`\`bash
   npm run dev
   \`\`\`

## Future Enhancements

### Planned Features
- Payment history display using `get_payment_history()`
- Event monitoring using `get_events()`
- Admin controls for grace period and fee management
- Real-time notifications for claims and renewals
- Advanced analytics and reporting

### Potential Improvements
- Oracle price integration for real-time asset prices
- Multi-asset support with dynamic pricing
- Automated premium calculations
- Risk assessment algorithms
- Governance token integration

## Security Considerations
- All transactions require user signature approval
- Input validation on all forms
- Secure wallet integration
- Error boundary implementation
- Rate limiting for contract calls

This implementation provides a fully functional decentralized insurance platform with real-time smart contract integration, comprehensive policy management, and an intuitive user interface.
