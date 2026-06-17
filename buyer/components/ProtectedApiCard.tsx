"use client";

import type { BuyerState } from "@/lib/types";

type ProtectedApiCardProps = {
  state: BuyerState;
};

function apiStatus(state: BuyerState) {
  if (state.report) {
    return "unlocked";
  }

  if (state.encodedPayment) {
    return "payment sent";
  }

  if (state.challenge) {
    return "402 received";
  }

  return "not requested";
}

function formatUsdcBaseUnits(amount?: string) {
  if (!amount) {
    return "Pending";
  }

  const value = Number(amount) / 1_000_000;
  return `${value.toFixed(2)} USDC`;
}

export function ProtectedApiCard({ state }: ProtectedApiCardProps) {
  const accepted = state.challenge?.accepted;
  const status = apiStatus(state);

  return (
    <section className="rounded-md border border-zinc-800 bg-zinc-950 p-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Protected API</p>
        <h2 className="mt-1 text-lg font-semibold text-zinc-50">Opportunity Report API</h2>
        <p className="mt-2 text-sm text-zinc-400">
          The seller withholds this market report until x402 verification and settlement succeed.
        </p>
      </div>

      <dl className="mt-5 grid gap-3 text-sm">
        <div className="flex justify-between gap-4 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Price</dt>
          <dd className="font-mono text-zinc-100">{formatUsdcBaseUnits(accepted?.amount)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Status</dt>
          <dd className={status === "unlocked" ? "text-emerald-300" : "text-zinc-100"}>{status}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Payment rail</dt>
          <dd className="font-mono text-zinc-100">{accepted?.extra?.assetTransferMethod ?? "Pending"}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Network</dt>
          <dd className="font-mono text-zinc-100">{accepted?.network ?? "Base Sepolia"}</dd>
        </div>
      </dl>
    </section>
  );
}
