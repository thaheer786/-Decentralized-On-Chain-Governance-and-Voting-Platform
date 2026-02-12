import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Decentralized Governance Platform",
  description: "A decentralized on-chain voting platform using ERC-20 governance tokens",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-900 text-white">
        <div className="min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
