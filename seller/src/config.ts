import "dotenv/config";
import { HTTPFacilitatorClient } from "@x402/core/server";

const PLACEHOLDER_ADDRESS = "0x0000000000000000000000000000000000000000";
type Caip2NetworkId = `${string}:${string}`;

function requiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required.`);
  }

  return value;
}

function assertAddress(value: string, name: string): `0x${string}` {
  if (!/^0x[a-fA-F0-9]{40}$/.test(value) || value === PLACEHOLDER_ADDRESS) {
    throw new Error(`${name} must be set to a real EVM address.`);
  }

  return value as `0x${string}`;
}

export const PORT = Number(process.env.PORT ?? "4402");
export const CORS_ORIGIN = process.env.CORS_ORIGIN ?? "http://localhost:3000";
export const NETWORK_ID = (process.env.X402_NETWORK_ID ?? "eip155:84532") as Caip2NetworkId;
export const PRICE_USD = process.env.X402_PRICE_USD ?? "$0.01";
export const payToAddress = assertAddress(
  requiredEnv("SELLER_PAY_TO_ADDRESS"),
  "SELLER_PAY_TO_ADDRESS",
);

export const facilitatorClient = new HTTPFacilitatorClient({
  url:
    process.env.X402_FACILITATOR_URL ??
    "https://tx-sentinel-base-sepolia.api.cx.metamask.io/platform/v2/x402",
});
