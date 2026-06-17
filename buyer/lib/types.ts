import type {
  GetSupportedExecutionPermissionsResult,
  RequestExecutionPermissionsReturnType,
} from "@metamask/smart-accounts-kit/actions";
import type { Address, Hex } from "viem";

export type ActivityStatus = "idle" | "running" | "success" | "error" | "blocked";

export type ActivityItem = {
  id: string;
  at: string;
  label: string;
  status: ActivityStatus;
  detail?: string;
};

export type SessionAccountState = {
  address: Address;
  privateKeyStored: boolean;
};

export type PaymentRequirements = {
  scheme: string;
  network: string;
  amount: string;
  asset: Address;
  payTo: Address;
  maxTimeoutSeconds: number;
  extra?: {
    name?: string;
    version?: string;
    assetTransferMethod?: string;
    facilitators?: Address[];
    facilitatorAddresses?: Address[];
    [key: string]: unknown;
  };
};

export type PaymentRequired = {
  x402Version: number;
  error?: string;
  resource?: {
    url: string;
    description?: string;
    mimeType?: string;
  };
  accepts: PaymentRequirements[];
};

export type X402Challenge = {
  status: 402;
  rawHeader: string;
  decoded: PaymentRequired;
  accepted: PaymentRequirements;
  facilitatorAddresses: Address[];
};

export type GrantedPermission =
  NonNullable<RequestExecutionPermissionsReturnType[number]> & {
    context: Hex;
    delegationManager: Address;
    from: Address;
  };

export type PaymentPayload = {
  x402Version: number;
  accepted: PaymentRequirements;
  payload: {
    delegationManager: Address;
    permissionContext: Hex;
    delegator: Address;
  };
};

export type OpportunityReport = {
  generatedAt: string;
  assetPair: string;
  reportCost: string;
  quote: {
    currentEthPriceUsd: number;
    bidUsd: number;
    askUsd: number;
    spreadUsd: number;
    spreadBps: number;
    exchangeTimestamp: string | null;
    source: string;
  };
  change24h: {
    openUsd: number;
    highUsd: number;
    lowUsd: number;
    percent: number;
  };
  liquidity: {
    volume24hEth: number;
    volume30dEth: number;
    signal: "high" | "medium" | "low";
    basis: string;
  };
  riskNotes: string[];
  usefulness: string;
  disclaimer: string;
};

export type BuyerState = {
  walletAddress?: Address;
  chainId?: number;
  supportedPermissions?: GetSupportedExecutionPermissionsResult;
  sessionAccount?: SessionAccountState;
  challenge?: X402Challenge;
  grantedPermission?: GrantedPermission;
  permissionExpiry?: number;
  redelegatedPermissionContext?: Hex;
  paymentPayload?: PaymentPayload;
  encodedPayment?: string;
  report?: OpportunityReport;
  blocker?: string;
};
