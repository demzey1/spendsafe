import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const buyerDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(buyerDir, ".."),
  },
};

export default nextConfig;
