"use client";

import type { BuyerState } from "@/lib/types";

type PermissionCardProps = {
  state: BuyerState;
  isBusy: boolean;
  canRequest: boolean;
  onGrantPermission: () => void;
};

function shortHex(value?: string) {
  if (!value) {
    return "Pending";
  }

  return `${value.slice(0, 10)}...${value.slice(-8)}`;
}

export function PermissionCard({
  state,
  isBusy,
  canRequest,
  onGrantPermission,
}: PermissionCardProps) {
  const accepted = state.challenge?.accepted;
  const expiry = state.permissionExpiry
    ? new Date(state.permissionExpiry * 1000).toLocaleString()
    : "Pending";
  const cost = accepted ? `${(Number(accepted.amount) / 1_000_000).toFixed(2)} USDC` : "Pending";
  const token = accepted?.asset ?? "Pending";

  return (
    <section className="rounded-md border border-zinc-800 bg-zinc-950 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Permission</p>
          <h2 className="mt-1 text-lg font-semibold text-zinc-50">MetaMask grant</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            MetaMask grants the session account a bounded ERC-20 allowance for this paid API only.
          </p>
        </div>
        <button
          type="button"
          className="rounded-md border border-violet-400 bg-violet-400 px-3 py-2 text-sm font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!canRequest || isBusy}
          onClick={onGrantPermission}
        >
          Grant Permission
        </button>
      </div>

      <dl className="mt-5 grid gap-3 text-sm">
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Resource cost</dt>
          <dd className="font-mono text-zinc-100">{cost}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Token</dt>
          <dd className="max-w-[210px] truncate font-mono text-zinc-100">{token}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Expiry</dt>
          <dd className="text-right text-zinc-100">{expiry}</dd>
        </div>
        <div className="border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Redeemer / facilitator</dt>
          <dd className="mt-2 space-y-1 font-mono text-xs text-zinc-300">
            {state.challenge?.facilitatorAddresses.length
              ? state.challenge.facilitatorAddresses.map((address) => <div key={address}>{address}</div>)
              : "Pending"}
          </dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Permission status</dt>
          <dd className={state.grantedPermission ? "text-emerald-300" : "text-zinc-400"}>
            {state.grantedPermission ? "Granted" : "Not granted"}
          </dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Permission context</dt>
          <dd className="font-mono text-zinc-100">{shortHex(state.grantedPermission?.context)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-zinc-900 pt-3">
          <dt className="text-zinc-500">Redelegated context</dt>
          <dd className="font-mono text-zinc-100">{shortHex(state.redelegatedPermissionContext)}</dd>
        </div>
      </dl>
    </section>
  );
}
