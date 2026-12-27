import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Ferry Company | You Buy It, We Fly It — Global Aircraft Ferry & Pre-Buy",
  description:
    "International aircraft ferry flights, Air Tractor AT-802 & turboprop deliveries, auxiliary ferry tank installations, FAA/global permits, and pre-buy inspections.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#161616] text-[#F5F5F0] antialiased selection:bg-[#D4AF37]/30">
        {children}
      </body>
    </html>
  );
}
