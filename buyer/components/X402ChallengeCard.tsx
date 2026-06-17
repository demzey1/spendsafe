"use client";

import type { X402Challenge } from "@/lib/types";

type X402ChallengeCardProps = {
  challenge?: X402Challenge;
  isBusy: boolean;
  canRequest: boolean;
  onRequest: () => void;
};

export function X402ChallengeCard({
  challenge,
  isBusy,
  canRequest,
  onRequest,
}: X402ChallengeCardProps) {
  const accepted = challenge?.accepted;

  return (
    <section className="rounded-md border border-zinc-800 bg-zinc-950 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">x402 Challenge</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Calls the seller without payment and reads the real PAYMENT-REQUIRED header.
          </p>
        </div>
        <button
          type="button"
          className="rounded-md border border-sky-500 bg-sky-500 px-3 py-2 text-sm font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!canRequest || isBusy}
          onClick={onRequest}
        >
          Get 402
        </button>
      </div>

      <dl className="mt-5 grid gap-3 text-sm">
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Status</dt>
          <dd className={challenge ? "text-emerald-300" : "text-zinc-400"}>
            {challenge ? "402 received" : "Waiting"}
          </dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Network</dt>
          <dd className="font-mono text-zinc-200">{accepted?.network ?? "Pending"}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Cost</dt>
          <dd className="font-mono text-zinc-200">{accepted ? `${accepted.amount} base units` : "Pending"}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Transfer method</dt>
          <dd className="font-mono text-zinc-200">{accepted?.extra?.assetTransferMethod ?? "Pending"}</dd>
        </div>
        <div className="border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Facilitators</dt>
          <dd className="mt-2 space-y-1 font-mono text-xs text-zinc-300">
            {challenge?.facilitatorAddresses.length
              ? challenge.facilitatorAddresses.map((address) => <div key={address}>{address}</div>)
              : "Pending"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
