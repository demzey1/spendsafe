import { PRICE_USD } from "./config.js";

type CoinbaseTickerResponse = {
  bid?: string;
  ask?: string;
  volume?: string;
  price?: string;
  time?: string;
  rfq_volume?: string;
};

type CoinbaseStatsResponse = {
  open?: string;
  high?: string;
  low?: string;
  last?: string;
  volume?: string;
  volume_30day?: string;
  rfq_volume_24hour?: string;
  rfq_volume_30day?: string;
};

const ASSET_PAIR = "ETH-USD";

async function fetchCoinbaseJson<T>(path: string) {
  const response = await fetch(`https://api.exchange.coinbase.com${path}`, {
    headers: {
      accept: "application/json",
      "user-agent": "SafeSpend-Agent-Hackathon-MVP",
    },
  });

  if (!response.ok) {
    throw new Error(`Coinbase request failed for ${path}: ${response.status}`);
  }

  return (await response.json()) as T;
}

function toNumber(value: string | undefined, label: string) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    throw new Error(`Coinbase response missing numeric ${label}.`);
  }

  return parsed;
}

function percentChange(current: number, open: number) {
  return ((current - open) / open) * 100;
}

function liquiditySignal(volumeEth: number, bid: number, ask: number) {
  const spreadUsd = ask - bid;
  const spreadBps = bid > 0 ? (spreadUsd / bid) * 10_000 : null;

  if (volumeEth >= 50_000 && spreadBps !== null && spreadBps < 5) {
    return "high";
  }

  if (volumeEth >= 10_000 && spreadBps !== null && spreadBps < 15) {
    return "medium";
  }

  return "low";
}

export async function buildOpportunityReport() {
  const [ticker, stats] = await Promise.all([
    fetchCoinbaseJson<CoinbaseTickerResponse>(`/products/${ASSET_PAIR}/ticker`),
    fetchCoinbaseJson<CoinbaseStatsResponse>(`/products/${ASSET_PAIR}/stats`),
  ]);

  const currentPriceUsd = toNumber(ticker.price ?? stats.last, "ETH price");
  const open24hUsd = toNumber(stats.open, "24h open");
  const bidUsd = toNumber(ticker.bid, "bid");
  const askUsd = toNumber(ticker.ask, "ask");
  const volume24hEth = toNumber(stats.volume ?? ticker.volume, "24h volume");
  const volume30dEth = toNumber(stats.volume_30day, "30d volume");
  const change24hPercent = percentChange(currentPriceUsd, open24hUsd);
  const spreadUsd = askUsd - bidUsd;
  const spreadBps = (spreadUsd / bidUsd) * 10_000;

  return {
    generatedAt: new Date().toISOString(),
    assetPair: ASSET_PAIR,
    reportCost: PRICE_USD,
    quote: {
      currentEthPriceUsd: currentPriceUsd,
      bidUsd,
      askUsd,
      spreadUsd: Number(spreadUsd.toFixed(2)),
      spreadBps: Number(spreadBps.toFixed(2)),
      exchangeTimestamp: ticker.time ?? null,
      source: "coinbase-exchange-public-products-api",
    },
    change24h: {
      openUsd: open24hUsd,
      highUsd: toNumber(stats.high, "24h high"),
      lowUsd: toNumber(stats.low, "24h low"),
      percent: Number(change24hPercent.toFixed(2)),
    },
    liquidity: {
      volume24hEth,
      volume30dEth,
      signal: liquiditySignal(volume24hEth, bidUsd, askUsd),
      basis:
        "Signal is derived from Coinbase ETH-USD 24h volume and current bid/ask spread.",
    },
    riskNotes: [
      "ETH price can move sharply after this report is generated.",
      "Bid/ask spread and liquidity can deteriorate during volatile periods.",
      "This endpoint sells market information only and does not execute trades.",
      "Payment for this report does not imply any investment outcome.",
    ],
    usefulness:
      "Useful as a paid, timestamped market snapshot before a buyer agent decides whether to request more data or take an independent action elsewhere.",
    disclaimer: "This is not guaranteed profit or financial advice.",
  };
}
