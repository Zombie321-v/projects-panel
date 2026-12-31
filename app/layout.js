import "./globals.css";
// GOOGLE VERIFICATION: purani site ki google-site-verification wali line
// neeche metadata.verification.google mein paste karo, warna Google ownership jayegi.
export const metadata = {
  metadataBase: new URL("https://projectspanel.vercel.app"),
  title: "4 SUPS — Cyber Security Portfolio",
  description: "Projects by 4 SUPS — three phishing traps and the detector that catches them. If you think you are safe, think again.",
  verification: { google: "PASTE-GOOGLE-SITE-VERIFICATION-HERE" },
  openGraph: { title: "4 SUPS — Cyber Security Portfolio", description: "If you think you are safe, think again 💀" },
};
export default function RootLayout({ children }) {
  return (<html lang="en"><body className="locked">{children}</body></html>);
}
