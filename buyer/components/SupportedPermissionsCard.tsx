"use client";

import type { GetSupportedExecutionPermissionsResult } from "@metamask/smart-accounts-kit/actions";

type SupportedPermissionsCardProps = {
  supportedPermissions?: GetSupportedExecutionPermissionsResult;
};

function SupportPill({ label, active }: { label: string; active: boolean }) {
  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-medium ${
        active
          ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-200"
          : "border-zinc-800 bg-zinc-900 text-zinc-500"
      }`}
    >
      {label}
    </span>
  );
}

export function SupportedPermissionsCard({
  supportedPermissions,
}: SupportedPermissionsCardProps) {
  const supportsAllowance = Boolean(supportedPermissions?.["erc20-token-allowance"]);
  const supportsPeriodic = Boolean(supportedPermissions?.["erc20-token-periodic"]);
  const entries = supportedPermissions ? Object.entries(supportedPermissions) : [];

  return (
    <section className="rounded-md border border-zinc-800 bg-zinc-950 p-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
          Supported Permissions
        </p>
        <h2 className="mt-1 text-lg font-semibold text-zinc-50">MetaMask capability check</h2>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <SupportPill label="ERC-20 allowance" active={supportsAllowance} />
        <SupportPill label="ERC-20 periodic" active={supportsPeriodic} />
      </div>

      <div className="mt-5 max-h-56 overflow-auto rounded-md border border-zinc-900 bg-zinc-950/80 p-3">
        {entries.length === 0 ? (
          <p className="text-sm text-zinc-500">Connect MetaMask to query supported execution permissions.</p>
        ) : (
          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-zinc-300">
            {JSON.stringify(supportedPermissions, null, 2)}
          </pre>
        )}
      </div>
    </section>
  );
}
