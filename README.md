# SafeSpend Agent

**Let agents buy paid APIs only through MetaMask-approved permissions.**

SafeSpend Agent is a no-mock hackathon MVP for the MetaMask Smart Accounts Kit x 1Shot API Hackathon. It demonstrates a real buyer app and seller API where an agent can unlock paid information only through a bounded permission granted by the user in MetaMask.

## Problem

AI agents increasingly need to pay for APIs, data, and services. But users should not give agents unlimited wallet access or broad signing authority just so an agent can buy one paid API response.

## Solution

SafeSpend Agent uses MetaMask Smart Accounts Kit Advanced Permissions and x402/ERC-7710 so an agent can unlock a paid API only through a user-approved permission.

The seller exposes a protected x402 endpoint. The buyer first receives a real `402 Payment Required` challenge, then asks MetaMask for a bounded ERC-20 Advanced Permission assigned to a session account. The session account creates a redelegated permission context, builds an x402/ERC-7710 payment payload, sends it as `PAYMENT-SIGNATURE`, and unlocks the report only after the seller verifies and settles through the MetaMask x402 facilitator.

## Project Structure

```text
buyer/   Next.js App Router buyer dashboard
seller/  Express x402-protected seller API
README.md
```

## Main Demo Flow

1. Connect MetaMask.
2. Call the protected Opportunity Report API.
3. Receive `402 Payment Required`.
4. Decode the x402 payment requirements.
5. Request a bounded MetaMask Advanced Permission.
6. Create a redelegation/payment payload.
7. Send `PAYMENT-SIGNATURE`.
8. Unlock the Opportunity Report.
9. Show the full activity log and report.

The report sells information only. It does not execute trades and does not claim guaranteed profit.

## How It Uses MetaMask

The buyer app uses MetaMask Smart Accounts Kit Advanced Permissions through viem wallet clients.

Key APIs and actions:

- `erc7715ProviderActions()` extends the MetaMask wallet client.
- `walletClient.getSupportedExecutionPermissions()` checks which permission types MetaMask supports.
- `walletClient.requestExecutionPermissions()` requests a real `erc20-token-allowance` permission.
- The permission is assigned to the browser-created session account address.
- The allowance amount equals the x402 resource cost returned by the seller.
- The request includes facilitator addresses as the Smart Accounts Kit `redeemer` restriction.
- `erc7710WalletActions()` extends the session account wallet client.
- `redelegatePermissionContextOpen()` creates the redelegated permission context used in the x402 payment payload.

The app does not create fake permission state. If MetaMask rejects the request, the flow stops and the UI logs the blocker.

## How It Uses x402 / ERC-7710

The seller protects:

```text
GET /api/opportunity-report
```

The x402 flow:

1. The buyer calls the endpoint without payment.
2. The seller returns `HTTP 402 Payment Required`.
3. The response includes a real `PAYMENT-REQUIRED` header.
4. The buyer decodes that header and selects an accepted payment requirement.
5. The buyer verifies `extra.assetTransferMethod === "erc7710"`.
6. The buyer requests a MetaMask Advanced Permission for the exact resource cost.
7. The buyer creates a payload containing:
   - `x402Version`
   - accepted payment requirement
   - `delegationManager`
   - `permissionContext`
   - `delegator`
8. The buyer base64-encodes the payload and sends it in `PAYMENT-SIGNATURE`.
9. The seller verifies and settles through the MetaMask x402 facilitator.
10. The seller returns the Opportunity Report only after valid payment.

The seller does not return the report for missing or invalid payment.

## What Is Real

- Real MetaMask wallet connection.
- Real `getSupportedExecutionPermissions()` check.
- Real `requestExecutionPermissions()` Advanced Permissions request.
- Real session account used for redelegation signing.
- Real x402-protected Express endpoint.
- Real `402 Payment Required` response from `@x402/express`.
- Real ERC-7710 payment requirements using `@metamask/x402`.
- Real payment unlock flow through `PAYMENT-SIGNATURE`.
- Real public market data for the report from Coinbase public ETH-USD endpoints.

## What Is Not Included

- 1Shot relayer integration is not included. It is a stretch goal.
- Venice AI report generation is not included. It is a stretch goal.
- Mainnet payment or trading is not included.
- The app does not execute trades.
- The app does not claim or simulate guaranteed profit.
- There is no fake local “payment succeeded” bypass.

## Requirements

- Node.js 20.19 or newer.
- npm 10 or newer.
- MetaMask Flask 13.5.0 or newer for Advanced Permissions.
- Base Sepolia configured in MetaMask.
- Base Sepolia ETH for gas where needed.
- Base Sepolia USDC for the paying smart account.
- A seller payout wallet address on Base Sepolia.

Base Sepolia:

```text
Chain ID: 84532
x402 network: eip155:84532
USDC: 0x036CbD53842c5426634e7929541eC2318f3dCF7e
```

## Setup

Install dependencies from the repository root:

```bash
npm install
```

Create env files:

```bash
cp buyer/.env.example buyer/.env.local
cp seller/.env.example seller/.env
```

### Seller Environment

Edit `seller/.env`:

```text
PORT=4402
CORS_ORIGIN=http://localhost:3000
SELLER_PAY_TO_ADDRESS=<your Base Sepolia seller payout address>
X402_NETWORK_ID=eip155:84532
X402_PRICE_USD=$0.01
X402_FACILITATOR_URL=https://tx-sentinel-base-sepolia.api.cx.metamask.io/platform/v2/x402
```

`SELLER_PAY_TO_ADDRESS` must be a real EVM address. The seller exits if it is missing or left as the zero-address placeholder.

Run the seller:

```bash
npm run dev:seller
```

Seller URL:

```text
http://localhost:4402
```

Seller health check:

```bash
curl -i http://localhost:4402/health
```

Unpaid challenge test:

```bash
curl -i -H "Accept: application/json" http://localhost:4402/api/opportunity-report
```

Expected result:

```text
HTTP/1.1 402 Payment Required
PAYMENT-REQUIRED: <base64url x402 payment requirements>
{}
```

Invalid payment test:

```bash
curl -i \
  -H "Accept: application/json" \
  -H "PAYMENT-SIGNATURE: definitely-not-valid" \
  http://localhost:4402/api/opportunity-report
```

Expected result: `HTTP/1.1 402 Payment Required` and no report body.

### Buyer Environment

Edit `buyer/.env.local` if needed:

```text
NEXT_PUBLIC_SELLER_API_URL=http://localhost:4402
NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL=https://sepolia.base.org
NEXT_PUBLIC_BASE_SEPOLIA_USDC_ADDRESS=0x036CbD53842c5426634e7929541eC2318f3dCF7e
```

Run the buyer:

```bash
npm run dev:buyer
```

Buyer URL:

```text
http://localhost:3000
```

### Run Both Services

From the repository root:

```bash
npm run dev
```

### Build and Typecheck

```bash
npm run typecheck
npm run build
```

## Testnet Funding Notes

- Use Base Sepolia only.
- The connected MetaMask account must be able to grant Advanced Permissions.
- The paying smart account/session flow must have access to enough Base Sepolia USDC for the report price.
- The seller payout address must be configured before running the seller.
- If the facilitator rejects settlement, the buyer UI logs the blocker instead of pretending payment succeeded.

## Opportunity Report

The paid report includes:

- `assetPair`
- `reportCost`
- current ETH price / quote
- 24h change
- risk notes
- liquidity or confidence signal
- usefulness explanation
- disclaimer: `This is not guaranteed profit or financial advice.`

The endpoint sells information. It does not execute trades.

## Security Notes

- Testnet only.
- No mainnet trading.
- No private key hardcoding.
- No guaranteed profit claims.
- Not financial advice.
- The browser session account key is generated locally for the MVP and stored in browser local storage. It is used for session-account redelegation signing, not as a fake permission substitute.
- The seller never returns the protected report without valid x402 payment.

## 2-Minute Demo Script

“This is SafeSpend Agent.”

“The problem is that AI agents may need to buy paid APIs, but the agent cannot spend freely. Users should not give an agent unlimited wallet access.”

“First, I connect MetaMask. The app checks supported MetaMask Advanced Permissions and creates a session account for the agent.”

“Next, the agent calls a paid x402 API and receives `402 Payment Required`. The seller returns real payment requirements for the Opportunity Report API.”

“The app decodes those requirements and shows the cost, token, network, and facilitator redeemer addresses.”

“Then the user grants a bounded MetaMask Advanced Permission. For this MVP, the permission is an ERC-20 allowance equal to the report cost.”

“The session account uses that permission to create a redelegated payment context. It builds the x402/ERC-7710 payload and sends it in the `PAYMENT-SIGNATURE` header.”

“The API unlocks only after valid payment is verified and settled through the MetaMask x402 facilitator.”

“The report gives market and risk information, not guaranteed profit. This is not financial advice.”

“This demonstrates safe agent spending with MetaMask Smart Accounts: the user approves the boundary, and the agent can buy only the paid API it was allowed to buy.”

## References

- MetaMask Advanced Permissions: https://docs.metamask.io/smart-accounts-kit/concepts/advanced-permissions/
- MetaMask x402 buyer guide: https://docs.metamask.io/smart-accounts-kit/guides/x402/buyer/advanced-permissions/
- MetaMask x402 seller guide: https://docs.metamask.io/smart-accounts-kit/guides/x402/seller/
- x402 seller quickstart: https://docs.x402.org/getting-started/quickstart-for-sellers
- Circle USDC contract addresses: https://developers.circle.com/stablecoins/usdc-contract-addresses
