import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SafeSpend Agent",
  description: "Real x402 buyer using MetaMask Smart Accounts Kit Advanced Permissions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
