"use client";

import type { OpportunityReport } from "@/lib/types";

type ReportCardProps = {
  report?: OpportunityReport;
  blocker?: string;
};

export function ReportCard({ report, blocker }: ReportCardProps) {
  return (
    <section className="rounded-md border border-zinc-800 bg-zinc-950 p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Report Card</p>
      <h2 className="mt-1 text-lg font-semibold text-zinc-50">Paid Opportunity Report</h2>

      {blocker ? (
        <div className="mt-4 rounded-md border border-amber-700 bg-amber-950/40 p-3 text-sm text-amber-100">
          {blocker}
        </div>
      ) : null}

      {!report ? (
        <p className="mt-4 text-sm text-zinc-400">
          No report unlocked yet. The report appears here only after x402 payment succeeds.
        </p>
      ) : (
        <div className="mt-5 grid gap-4 text-sm">
          <div className="grid gap-2 border-t border-zinc-900 pt-3">
            <div className="flex justify-between gap-3">
              <span className="text-zinc-500">Asset pair</span>
              <span className="font-mono text-zinc-100">{report.assetPair}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-zinc-500">Report cost</span>
              <span className="font-mono text-zinc-100">{report.reportCost}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-zinc-500">ETH price</span>
              <span className="font-mono text-zinc-100">${report.quote.currentEthPriceUsd}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-zinc-500">24h change</span>
              <span className={report.change24h.percent >= 0 ? "text-emerald-300" : "text-rose-300"}>
                {report.change24h.percent}%
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-zinc-500">Liquidity</span>
              <span className="text-zinc-100">{report.liquidity.signal}</span>
            </div>
          </div>

          <div className="border-t border-zinc-900 pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Risk Notes</h3>
            <ul className="mt-2 space-y-2 text-zinc-300">
              {report.riskNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>

          <p className="border-t border-zinc-900 pt-3 text-zinc-300">{report.usefulness}</p>
          <p className="font-semibold text-zinc-100">{report.disclaimer}</p>
        </div>
      )}
    </section>
  );
}
