"use client";

import { useState } from "react";
import { ActivityLog } from "@/components/ActivityLog";
import { AgentActionCard } from "@/components/AgentActionCard";
import { PermissionCard } from "@/components/PermissionCard";
import { ProtectedApiCard } from "@/components/ProtectedApiCard";
import { ReportCard } from "@/components/ReportCard";
import { SupportedPermissionsCard } from "@/components/SupportedPermissionsCard";
import { WalletCard } from "@/components/WalletCard";
import { connectMetaMask, createMetaMaskWalletClient } from "@/lib/metamaskClient";
import { loadOrCreateSessionAccount } from "@/lib/sessionAccount";
import type { ActivityItem, BuyerState, GrantedPermission, X402Challenge } from "@/lib/types";
import {
  buildPaymentPayload,
  encodePaymentPayload,
  fetchPaidReport,
  redelegatePermissionContext,
  requestAdvancedPermission,
  requestX402Challenge,
} from "@/lib/x402Buyer";

function nowLabel() {
  return new Date().toLocaleTimeString();
}

function usdcFromBaseUnits(amount: string) {
  return `${(Number(amount) / 1_000_000).toFixed(2)} USDC`;
}

export default function Home() {
  const [state, setState] = useState<BuyerState>({});
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [isBusy, setIsBusy] = useState(false);

  const addLog = (label: string, status: ActivityItem["status"] = "success", detail?: string) => {
    setItems((current) => [
      {
        id: crypto.randomUUID(),
        at: nowLabel(),
        label,
        status,
        detail,
      },
      ...current,
    ]);
  };

  const runFlow = async (task: () => Promise<void>) => {
    setIsBusy(true);
    setState((current) => ({ ...current, blocker: undefined }));

    try {
      await task();
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unknown error";
      setState((current) => ({ ...current, blocker: detail }));
      addLog("Blocked", "blocked", detail);
    } finally {
      setIsBusy(false);
    }
  };

  const connectAndCheck = async () => {
    if (state.walletAddress && state.sessionAccount && state.supportedPermissions) {
      return {
        walletAddress: state.walletAddress,
        sessionAddress: state.sessionAccount.address,
        supportedPermissions: state.supportedPermissions,
      };
    }

    const connection = await connectMetaMask();
    addLog("Connected MetaMask");

    const { account, privateKeyStored } = loadOrCreateSessionAccount();
    const supportedPermissions = await connection.walletClient.getSupportedExecutionPermissions();
    addLog("Checked supported permissions");

    setState((current) => ({
      ...current,
      walletAddress: connection.address,
      chainId: connection.chainId,
      supportedPermissions,
      sessionAccount: {
        address: account.address,
        privateKeyStored,
      },
    }));

    return {
      walletAddress: connection.address,
      sessionAddress: account.address,
      supportedPermissions,
    };
  };

  const fetchChallenge = async () => {
    if (state.challenge) {
      return state.challenge;
    }

    addLog("Requested protected API");
    const challenge = await requestX402Challenge();
    addLog("Received 402 Payment Required");
    addLog(
      "Decoded payment requirements",
      "success",
      `${usdcFromBaseUnits(challenge.accepted.amount)} for Opportunity Report API via ${challenge.accepted.extra?.assetTransferMethod}.`,
    );

    setState((current) => ({
      ...current,
      challenge,
    }));

    return challenge;
  };

  const grantPermission = async ({
    walletAddress,
    sessionAddress,
    challenge,
  }: {
    walletAddress: `0x${string}`;
    sessionAddress: `0x${string}`;
    challenge: X402Challenge;
  }) => {
    if (state.grantedPermission) {
      return {
        permission: state.grantedPermission,
        expiry: state.permissionExpiry,
      };
    }

    const supportedPermissions =
      state.supportedPermissions ??
      (await createMetaMaskWalletClient().getSupportedExecutionPermissions());

    if (!supportedPermissions["erc20-token-allowance"]) {
      throw new Error("MetaMask did not report support for erc20-token-allowance.");
    }

    addLog("Requested Advanced Permission");
    const { permission, expiry } = await requestAdvancedPermission({
      accepted: challenge.accepted,
      facilitatorAddresses: challenge.facilitatorAddresses,
      sessionAccountAddress: sessionAddress,
      walletAddress,
    });
    addLog(
      "Permission granted",
      "success",
      `MetaMask granted exactly ${usdcFromBaseUnits(challenge.accepted.amount)} to the session account for this paid API.`,
    );

    setState((current) => ({
      ...current,
      supportedPermissions,
      grantedPermission: permission,
      permissionExpiry: expiry,
    }));

    return {
      permission,
      expiry,
    };
  };

  const payAndUnlock = async ({
    challenge,
    permission,
  }: {
    challenge: X402Challenge;
    permission: GrantedPermission;
  }) => {
    const redelegatedPermissionContext =
      state.redelegatedPermissionContext ?? (await redelegatePermissionContext(permission));

    if (!state.redelegatedPermissionContext) {
      addLog("Created redelegation");
    }

    const paymentPayload = buildPaymentPayload({
      x402Version: challenge.decoded.x402Version,
      accepted: challenge.accepted,
      permission,
      redelegatedPermissionContext,
    });
    const encodedPayment = encodePaymentPayload(paymentPayload);

    setState((current) => ({
      ...current,
      redelegatedPermissionContext,
      paymentPayload,
      encodedPayment,
    }));

    addLog("Sent PAYMENT-SIGNATURE");
    const report = await fetchPaidReport(encodedPayment);
    addLog("Report unlocked");

    setState((current) => ({
      ...current,
      report,
    }));
  };

  const handleConnect = () => {
    void runFlow(async () => {
      await connectAndCheck();
    });
  };

  const handleChallengeOnly = () => {
    void runFlow(async () => {
      await connectAndCheck();
      await fetchChallenge();
    });
  };

  const handleGrantPermission = () => {
    void runFlow(async () => {
      const connection = await connectAndCheck();
      const challenge = await fetchChallenge();

      await grantPermission({
        walletAddress: connection.walletAddress,
        sessionAddress: connection.sessionAddress,
        challenge,
      });
    });
  };

  const handleGetOpportunityReport = () => {
    void runFlow(async () => {
      const connection = await connectAndCheck();
      const challenge = await fetchChallenge();
      const { permission } = await grantPermission({
        walletAddress: connection.walletAddress,
        sessionAddress: connection.sessionAddress,
        challenge,
      });

      await payAndUnlock({
        challenge,
        permission,
      });
    });
  };

  const statusBadges = [
    { label: "MetaMask Connected", active: Boolean(state.walletAddress) },
    { label: "Smart Account", active: Boolean(state.sessionAccount) },
    { label: "Advanced Permissions", active: Boolean(state.supportedPermissions) },
    { label: "x402 ERC-7710", active: Boolean(state.challenge) },
    { label: "Base Sepolia", active: state.chainId === 84532 },
    { label: "1Shot Optional", active: false },
    { label: "Venice AI Optional", active: false },
  ];

  const canRequestChallenge = Boolean(state.walletAddress && state.sessionAccount);
  const canGrantPermission = Boolean(state.walletAddress && state.sessionAccount && state.challenge);
  const canRunAgent = Boolean(state.walletAddress && state.sessionAccount);

  return (
    <main className="min-h-screen bg-[#090a0d] text-zinc-100">
      <div className="mx-auto w-full max-w-7xl px-5 py-6">
        <header className="border-b border-zinc-800 pb-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-300">
                Permission / payment control center
              </p>
              <h1 className="mt-2 text-4xl font-semibold tracking-normal text-zinc-50">
                SafeSpend Agent
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-300">
                Let agents buy paid APIs only through MetaMask-approved permissions.
              </p>
            </div>
            <button
              type="button"
              className="w-full rounded-md border border-emerald-500 bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 lg:w-auto"
              disabled={isBusy}
              onClick={handleConnect}
            >
              Connect MetaMask
            </button>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {statusBadges.map((badge) => (
              <span
                key={badge.label}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  badge.active
                    ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                    : "border-zinc-800 bg-zinc-900 text-zinc-500"
                }`}
              >
                {badge.label}
              </span>
            ))}
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(340px,440px)]">
          <div className="grid gap-5">
            <WalletCard
              walletAddress={state.walletAddress}
              chainId={state.chainId}
              sessionAddress={state.sessionAccount?.address}
              isBusy={isBusy}
              onConnect={handleConnect}
            />
            <SupportedPermissionsCard supportedPermissions={state.supportedPermissions} />
            <PermissionCard
              state={state}
              isBusy={isBusy}
              canRequest={canGrantPermission}
              onGrantPermission={handleGrantPermission}
            />
          </div>

          <div className="grid content-start gap-5">
            <ProtectedApiCard state={state} />
            <section className="rounded-md border border-zinc-800 bg-zinc-950 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                    x402 Challenge
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-zinc-50">Payment requirements</h2>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">
                    Fetches the protected API without payment so the seller returns a real 402 challenge.
                  </p>
                </div>
                <button
                  type="button"
                  className="rounded-md border border-sky-500 bg-sky-500 px-3 py-2 text-sm font-semibold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!canRequestChallenge || isBusy}
                  onClick={handleChallengeOnly}
                >
                  Get 402
                </button>
              </div>
              <dl className="mt-5 grid gap-3 text-sm">
                <div className="flex justify-between gap-4 border-t border-zinc-900 pt-3">
                  <dt className="text-zinc-500">What the agent wants</dt>
                  <dd className="text-right text-zinc-100">Opportunity Report API</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-zinc-900 pt-3">
                  <dt className="text-zinc-500">Challenge</dt>
                  <dd className={state.challenge ? "text-emerald-300" : "text-zinc-400"}>
                    {state.challenge ? "Received 402" : "Not requested"}
                  </dd>
                </div>
              </dl>
            </section>
            <AgentActionCard
              isBusy={isBusy}
              canRun={canRunAgent}
              onRun={handleGetOpportunityReport}
            />
            <ReportCard report={state.report} blocker={state.blocker} />
            <ActivityLog items={items} />
          </div>
        </div>
      </div>
    </main>
  );
}
