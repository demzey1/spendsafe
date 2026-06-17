"use client";

import type { ActivityItem } from "@/lib/types";

type ActivityLogProps = {
  items: ActivityItem[];
};

const statusClass = {
  idle: "text-zinc-400",
  running: "text-sky-300",
  success: "text-emerald-300",
  error: "text-rose-300",
  blocked: "text-amber-300",
};

export function ActivityLog({ items }: ActivityLogProps) {
  return (
    <section className="rounded-md border border-zinc-800 bg-zinc-950 p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Activity Log</p>
      <h2 className="mt-1 text-lg font-semibold text-zinc-50">Agent audit trail</h2>
      <ol className="mt-4 space-y-3">
        {items.length === 0 ? (
          <li className="text-sm text-zinc-500">No actions yet.</li>
        ) : (
          items.map((item) => (
            <li key={item.id} className="border-t border-zinc-900 pt-3">
              <div className="flex items-start justify-between gap-3">
                <span className="text-sm font-medium text-zinc-100">{item.label}</span>
                <span className={`text-xs font-semibold uppercase ${statusClass[item.status]}`}>
                  {item.status}
                </span>
              </div>
              <div className="mt-1 font-mono text-xs text-zinc-500">{item.at}</div>
              {item.detail ? <p className="mt-2 text-sm text-zinc-400">{item.detail}</p> : null}
            </li>
          ))
        )}
      </ol>
    </section>
  );
}
