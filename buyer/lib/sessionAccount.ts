"use client";

import { erc7710WalletActions } from "@metamask/smart-accounts-kit/actions";
import { createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { baseSepolia } from "viem/chains";
import { buyerConfig } from "./config";

const SESSION_PRIVATE_KEY_STORAGE_KEY = "safespend.sessionAccount.privateKey";

function randomPrivateKey() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);

  return `0x${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")}` as const;
}

export function loadOrCreateSessionAccount() {
  const stored = localStorage.getItem(SESSION_PRIVATE_KEY_STORAGE_KEY);
  const privateKey = (stored ?? randomPrivateKey()) as `0x${string}`;

  if (!stored) {
    localStorage.setItem(SESSION_PRIVATE_KEY_STORAGE_KEY, privateKey);
  }

  const account = privateKeyToAccount(privateKey);

  return {
    account,
    privateKeyStored: true,
  };
}

export function createSessionAccountWalletClient() {
  const { account } = loadOrCreateSessionAccount();

  return createWalletClient({
    account,
    chain: baseSepolia,
    transport: http(buyerConfig.baseSepoliaRpcUrl),
  }).extend(erc7710WalletActions());
}
