import cors from "cors";
import express, { type Request, type Response } from "express";
import { x402ExactEvmErc7710ServerScheme } from "@metamask/x402";
import { paymentMiddleware, x402ResourceServer } from "@x402/express";
import {
  CORS_ORIGIN,
  NETWORK_ID,
  PORT,
  PRICE_USD,
  facilitatorClient,
  payToAddress,
} from "./config.js";
import { buildOpportunityReport } from "./report.js";

const app = express();

app.disable("x-powered-by");

app.use(
  cors({
    origin: CORS_ORIGIN,
    exposedHeaders: [
      "PAYMENT-REQUIRED",
      "PAYMENT-RESPONSE",
      "PAYMENT-SIGNATURE",
      "X-PAYMENT",
      "X-PAYMENT-RESPONSE",
    ],
  }),
);

app.get("/health", (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: "safespend-seller",
    network: NETWORK_ID,
  });
});

app.use(
  paymentMiddleware(
    {
      "GET /api/opportunity-report": {
        accepts: [
          {
            scheme: "exact",
            price: PRICE_USD,
            network: NETWORK_ID,
            payTo: payToAddress,
            extra: {
              assetTransferMethod: "erc7710",
            },
          },
        ],
        description: "Access to SafeSpend Agent opportunity report",
        mimeType: "application/json",
      },
    },
    new x402ResourceServer(facilitatorClient).register(
      NETWORK_ID,
      new x402ExactEvmErc7710ServerScheme(),
    ),
  ),
);

app.get("/api/opportunity-report", async (_req: Request, res: Response) => {
  try {
    res.json(await buildOpportunityReport());
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown report error";

    res.status(502).json({
      error: "report_unavailable",
      message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`[seller] Server running on http://localhost:${PORT}`);
});
