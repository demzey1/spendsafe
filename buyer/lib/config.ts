import { getAddress } from "viem";

export const buyerConfig = {
  sellerApiUrl: process.env.NEXT_PUBLIC_SELLER_API_URL ?? "http://localhost:4402",
  baseSepoliaRpcUrl:
    process.env.NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL ?? "https://sepolia.base.org",
  baseSepoliaUsdcAddress: getAddress(
    process.env.NEXT_PUBLIC_BASE_SEPOLIA_USDC_ADDRESS ??
      "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
  ),
  permissionPeriodUsdc: process.env.NEXT_PUBLIC_PERMISSION_PERIOD_USDC ?? "10",
  permissionPeriodSeconds: Number(
    process.env.NEXT_PUBLIC_PERMISSION_PERIOD_SECONDS ?? "604800",
  ),
} as const;
