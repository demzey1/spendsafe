"use client";

import { erc7715ProviderActions } from "@metamask/smart-accounts-kit/actions";
import { createWalletClient, custom, numberToHex } from "viem";
import { baseSepolia } from "viem/chains";

export function assertMetaMaskProvider() {
  if (!window.ethereum) {
    throw new Error("MetaMask provider is unavailable. Install MetaMask Flask 13.5.0 or later.");
  }

  return window.ethereum;
}

export function createMetaMaskWalletClient() {
  return createWalletClient({
    chain: baseSepolia,
    transport: custom(assertMetaMaskProvider()),
  }).extend(erc7715ProviderActions());
}

export async function connectMetaMask() {
  const walletClient = createMetaMaskWalletClient();
  const [address] = await walletClient.requestAddresses();

  if (!address) {
    throw new Error("MetaMask did not return an account address.");
  }

  const chainId = await walletClient.getChainId();

  if (chainId !== baseSepolia.id) {
    await assertMetaMaskProvider().request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: numberToHex(baseSepolia.id) }],
    });
  }

  return {
    address,
    chainId: baseSepolia.id,
    walletClient,
  };
}
