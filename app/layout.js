import "./globals.css";
import { Great_Vibes, Archivo, Inter_Tight } from "next/font/google";

const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-signature", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const inter = Inter_Tight({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata = {
  metadataBase: new URL("https://projectspanel.vercel.app"),
  title: "4 SUPS — Cyber Security Portfolio",
  description:
    "Projects by 4 SUPS: three phishing trap simulators (Insta Blue Tick, PixelBoost Pro, MFC Location) and PhishGuard Detector. If you think you are safe, think again.",
  keywords: ["4 SUPS", "4SUPS", "cyber security portfolio", "PhishGuard", "phishing simulator"],
  openGraph: {
    title: "4 SUPS — Cyber Security Portfolio",
    description: "Three traps. One detector. If you think you are safe, think again.",
    type: "website",
    images: ["/falcon.png"],
  },
  // GOOGLE VERIFICATION: apni purani site se google-site-verification wali line
  // yahan paste karo, is tarah:  other: { "google-site-verification": "PASTE-YOUR-CODE-HERE" },
  // verification: { google: "PASTE-YOUR-CODE-HERE" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${greatVibes.variable} ${archivo.variable} ${inter.variable}`}>
      <head>
        {/* PASTE GOOGLE SITE VERIFICATION META TAG HERE (purani site se copy kar ke):
            <meta name="google-site-verification" content="PASTE-YOUR-CODE-HERE" /> */}
      </head>
      <body>{children}</body>
    </html>
  );
}
