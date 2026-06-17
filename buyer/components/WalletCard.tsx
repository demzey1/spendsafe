"use client";

import type { GetSupportedExecutionPermissionsResult } from "@metamask/smart-accounts-kit/actions";
import type { Address } from "viem";

type WalletCardProps = {
  walletAddress?: Address;
  chainId?: number;
  sessionAddress?: Address;
  isBusy: boolean;
  onConnect: () => void;
};

function shortAddress(address?: Address) {
  if (!address) {
    return "Not connected";
  }

  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function WalletCard({
  walletAddress,
  chainId,
  sessionAddress,
  isBusy,
  onConnect,
}: WalletCardProps) {
  return (
    <section className="rounded-md border border-zinc-800 bg-zinc-950 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Wallet</p>
          <h2 className="mt-1 text-lg font-semibold text-zinc-50">Connection state</h2>
        </div>
        <button
          type="button"
          className="rounded-md border border-emerald-500 bg-emerald-500 px-3 py-2 text-sm font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isBusy}
          onClick={onConnect}
        >
          Connect
        </button>
      </div>

      <dl className="mt-5 grid gap-3 text-sm">
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Connected EOA</dt>
          <dd className="font-mono text-zinc-100">{shortAddress(walletAddress)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Session account</dt>
          <dd className="font-mono text-zinc-100">{shortAddress(sessionAddress)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Network</dt>
          <dd className="font-mono text-zinc-100">{chainId ? `Base Sepolia (${chainId})` : "Pending"}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Smart account status</dt>
          <dd className={sessionAddress ? "text-emerald-300" : "text-zinc-400"}>
            {sessionAddress ? "Session account ready" : "Waiting"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
