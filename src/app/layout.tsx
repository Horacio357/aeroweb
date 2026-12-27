import type { Metadata } from "next";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://aerowebprueba.netlify.app"),
  title: "The Ferry Company | You Buy It, We Fly It — Global Aircraft Ferry & Pre-Buy",
  description:
    "International aircraft ferry flights, Air Tractor AT-802 & turboprop deliveries, auxiliary ferry tank installations, FAA/global permits, and pre-buy inspections.",
  openGraph: {
    title: "The Ferry Company — You Buy It, We Fly It",
    description:
      "Turnkey intercontinental & transoceanic aircraft ferry flights, auxiliary fuel tanks, FAA/global overflight permits, and on-site pre-buy inspections.",
    type: "website",
    siteName: "The Ferry Company",
    images: [
      {
        url: "/images/hero-at802.jpg",
        width: 1280,
        height: 720,
        alt: "Air Tractor AT-802 Ferry Aircraft — The Ferry Company",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Ferry Company — You Buy It, We Fly It",
    description:
      "International aircraft ferry flights, auxiliary fuel tank engineering, global permits & pre-buy inspections.",
    images: ["/images/hero-at802.jpg"],
  },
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
