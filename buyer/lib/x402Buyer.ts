"use client";

import { getSmartAccountsEnvironment } from "@metamask/smart-accounts-kit";
import { baseSepolia } from "viem/chains";
import { isAddress } from "viem";
import { buyerConfig } from "./config";
import { createMetaMaskWalletClient } from "./metamaskClient";
import { createSessionAccountWalletClient } from "./sessionAccount";
import type {
  GrantedPermission,
  OpportunityReport,
  PaymentPayload,
  PaymentRequired,
  PaymentRequirements,
  X402Challenge,
} from "./types";

const protectedPath = "/api/opportunity-report";

export function opportunityReportUrl() {
  return new URL(protectedPath, buyerConfig.sellerApiUrl).toString();
}

function decodeBase64Json<T>(encoded: string): T {
  const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const json = atob(padded);

  return JSON.parse(json) as T;
}

function encodeBase64Json(value: unknown) {
  return btoa(JSON.stringify(value));
}

function assertPaymentRequirement(value: PaymentRequirements) {
  if (value.scheme !== "exact") {
    throw new Error(`Unsupported x402 scheme: ${value.scheme}`);
  }

  if (value.network !== "eip155:84532") {
    throw new Error(`Unsupported x402 network: ${value.network}`);
  }

  if (value.extra?.assetTransferMethod !== "erc7710") {
    throw new Error("Seller does not accept ERC-7710 x402 payments.");
  }

  if (!isAddress(value.asset) || !isAddress(value.payTo)) {
    throw new Error("Payment requirements contain an invalid asset or payTo address.");
  }
}

export function getFacilitatorAddresses(accepted: PaymentRequirements) {
  const raw =
    accepted.extra?.facilitatorAddresses ?? accepted.extra?.facilitators ?? [];
  const addresses = raw.filter((address): address is `0x${string}` => {
    return typeof address === "string" && isAddress(address);
  });

  if (addresses.length === 0) {
    throw new Error("PAYMENT-REQUIRED did not include facilitator addresses for the redeemer rule.");
  }

  return addresses;
}

export async function requestX402Challenge(): Promise<X402Challenge> {
  const response = await fetch(opportunityReportUrl(), {
    method: "GET",
    headers: {
      accept: "application/json",
    },
  });

  if (response.status !== 402) {
    throw new Error(`Expected HTTP 402 from protected route; received ${response.status}.`);
  }

  const rawHeader = response.headers.get("PAYMENT-REQUIRED");

  if (!rawHeader) {
    throw new Error("Seller returned 402 but did not include PAYMENT-REQUIRED.");
  }

  const decoded = decodeBase64Json<PaymentRequired>(rawHeader);
  const accepted = decoded.accepts[0];

  if (!accepted) {
    throw new Error("PAYMENT-REQUIRED did not include accepted payment requirements.");
  }

  assertPaymentRequirement(accepted);

  return {
    status: 402,
    rawHeader,
    decoded,
    accepted,
    facilitatorAddresses: getFacilitatorAddresses(accepted),
  };
}

export async function requestAdvancedPermission({
  accepted,
  facilitatorAddresses,
  sessionAccountAddress,
  walletAddress,
}: {
  accepted: PaymentRequirements;
  facilitatorAddresses: `0x${string}`[];
  sessionAccountAddress: `0x${string}`;
  walletAddress: `0x${string}`;
}) {
  const walletClient = createMetaMaskWalletClient();
  const currentTime = Math.floor(Date.now() / 1000);
  const expiry = currentTime + 60 * 60;

  const permissions = await walletClient.requestExecutionPermissions([
    {
      chainId: baseSepolia.id,
      from: walletAddress,
      expiry,
      to: sessionAccountAddress,
      permission: {
        type: "erc20-token-allowance",
        data: {
          tokenAddress: accepted.asset,
          allowanceAmount: BigInt(accepted.amount),
          startTime: currentTime,
          justification: "Permission to pay this SafeSpend Agent x402 report cost.",
        },
        isAdjustmentAllowed: false,
      },
      redeemer: facilitatorAddresses,
    },
  ]);

  const permission = permissions[0];

  if (!permission) {
    throw new Error("MetaMask returned no granted permission.");
  }

  if (!permission.from) {
    throw new Error("Granted permission is missing the delegator address.");
  }

  return {
    permission: permission as GrantedPermission,
    expiry,
  };
}

export async function redelegatePermissionContext(permission: GrantedPermission) {
  const sessionAccountWalletClient = createSessionAccountWalletClient();
  const environment = getSmartAccountsEnvironment(baseSepolia.id);
  const { permissionContext } =
    await sessionAccountWalletClient.redelegatePermissionContextOpen({
      environment,
      permissionContext: permission.context,
    });

  return permissionContext;
}

export function buildPaymentPayload({
  x402Version,
  accepted,
  permission,
  redelegatedPermissionContext,
}: {
  x402Version: number;
  accepted: PaymentRequirements;
  permission: GrantedPermission;
  redelegatedPermissionContext: `0x${string}`;
}): PaymentPayload {
  return {
    x402Version,
    accepted,
    payload: {
      delegationManager: permission.delegationManager,
      permissionContext: redelegatedPermissionContext,
      delegator: permission.from,
    },
  };
}

export function encodePaymentPayload(paymentPayload: PaymentPayload) {
  return encodeBase64Json(paymentPayload);
}

export async function fetchPaidReport(encodedPayment: string) {
  const response = await fetch(opportunityReportUrl(), {
    method: "GET",
    headers: {
      accept: "application/json",
      "PAYMENT-SIGNATURE": encodedPayment,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Paid request failed with HTTP ${response.status}: ${body || "empty body"}`);
  }

  return (await response.json()) as OpportunityReport;
}
