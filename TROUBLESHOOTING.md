# KALE Shield Troubleshooting Guide

## 🚨 **Current Issue: "Transaction will fail - not a contract address"**

### **Problem Analysis**
The error `Error(Object, InvalidInput)` with message `"not a contract address"` indicates that your smart contract is trying to interact with a KALE token contract, but it cannot find a valid contract at the expected address.

### **Root Cause**
Your insurance smart contract needs to interact with a KALE token contract to:
1. **Collect premiums** from users
2. **Pay out claims** to policyholders  
3. **Manage pool liquidity**

However, the KALE token contract is either:
- ❌ **Not deployed** on Stellar testnet
- ❌ **Not properly configured** in the insurance contract
- ❌ **Contract not initialized** with the correct token address

### **Solutions (in order of priority)**

#### **1. 🔧 Initialize the Pool (Try First)**
I've added an "Initialize Pool" button to your dashboard. Try this first:

1. **Connect your wallet** to the dApp
2. **Look for the blue "Pool Initialization Required" card** 
3. **Click "Initialize Pool"** button
4. **Sign the transaction** in Freighter

This calls the `initialize_pool()` function which may set up the necessary token contract references.

#### **2. 🪙 Deploy KALE Token Contract**
If initialization doesn't work, you need to deploy a KALE token contract:

\`\`\`bash
# Deploy a standard Stellar token contract for KALE
soroban contract deploy \
  --wasm-hash <STELLAR_ASSET_CONTRACT_WASM_HASH> \
  --source <YOUR_ACCOUNT> \
  --network testnet
\`\`\`

#### **3. 🔗 Update Contract Configuration**
Your insurance contract may need to be configured with the KALE token contract address. Check if your contract has functions like:
- `set_token_contract()`
- `configure_token()`
- `set_kale_address()`

#### **4. 🧪 Use Test Tokens**
For testing, you could modify the contract to use XLM or USDC instead of KALE tokens temporarily.

### **Debugging Steps**

#### **Step 1: Check Contract State**
\`\`\`javascript
// Check if pool is initialized
const poolBalance = await contract.pool_balance()
console.log('Pool Balance:', poolBalance)

// Check total coverage
const totalCoverage = await contract.total_coverage()
console.log('Total Coverage:', totalCoverage)
\`\`\`

#### **Step 2: Check Network Configuration**
Verify you're on the correct network:
- **Network**: Stellar Soroban Testnet
- **RPC URL**: `https://soroban-testnet.stellar.org`
- **Contract ID**: `CC6XBXXHTADF3J3DOPW7PGIQQTPY66HPHN3ZJPRQDFDL75LO44ICPCBN`

#### **Step 3: Check Wallet Balance**
Ensure your wallet has:
- **XLM for transaction fees**
- **KALE tokens** (if the token exists)

### **Error Message Breakdown**

\`\`\`
Error(Object, InvalidInput) 
Event log: "not a contract address"
Function: create_monthly_policy
Parameters: [GDVKGWDSAGPP3HBWLUIBIKH4ZCHNFNQJ7J2HSPY3T7YEEJJXASVYWQV6, XLM, 3300000, 10000000000, 5000000000]
\`\`\`

**Translation**:
- ✅ **Function call is correct**: `create_monthly_policy` with valid parameters
- ✅ **User address is valid**: `GDVKGWDSAGPP3HBWLUIBIKH4ZCHNFNQJ7J2HSPY3T7YEEJJXASVYWQV6`
- ✅ **Parameters are valid**: Asset=XLM, Strike=33, Coverage=100000, Premium=50000
- ❌ **Token contract missing**: Contract can't find KALE token contract to transfer funds

### **Quick Fixes to Try**

#### **Option A: Initialize Pool (Recommended)**
1. Use the new "Initialize Pool" button in the dashboard
2. This may configure the contract with default settings

#### **Option B: Add Liquidity First**
1. Try adding liquidity to the pool before creating policies
2. This might initialize necessary contract state

#### **Option C: Check Contract Source**
Review your smart contract source code for:
- Token contract address configuration
- Initialization requirements
- Required setup steps

### **Prevention for Future**

1. **Deploy token contracts first** before insurance contract
2. **Initialize contracts** immediately after deployment
3. **Test with small amounts** before full deployment
4. **Document initialization steps** for your contract

### **Need Help?**

If these steps don't resolve the issue:

1. **Check contract source code** for initialization requirements
2. **Review Stellar documentation** for token contract deployment
3. **Test on Stellar testnet** with known working token contracts
4. **Consider using existing testnet tokens** (USDC, XLM) for initial testing

The dApp is working correctly - the issue is with the smart contract setup, not the frontend code! 🎯
