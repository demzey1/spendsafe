"use client";

type AgentActionCardProps = {
  isBusy: boolean;
  canRun: boolean;
  onRun: () => void;
};

export function AgentActionCard({ isBusy, canRun, onRun }: AgentActionCardProps) {
  return (
    <section className="rounded-md border border-emerald-900/70 bg-emerald-950/20 p-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">Agent Action</p>
        <h2 className="mt-1 text-lg font-semibold text-zinc-50">Buy paid information</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-300">
          The agent pays only for the Opportunity Report API using a MetaMask-approved ERC-20
          allowance. It does not execute trades, move into positions, or claim guaranteed profit.
        </p>
        <p className="mt-3 text-sm font-semibold text-zinc-100">
          This is not guaranteed profit or financial advice.
        </p>
      </div>

      <button
        type="button"
        className="mt-5 w-full rounded-md border border-emerald-400 bg-emerald-400 px-4 py-3 text-sm font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!canRun || isBusy}
        onClick={onRun}
      >
        Get Opportunity Report
      </button>
    </section>
  );
}
