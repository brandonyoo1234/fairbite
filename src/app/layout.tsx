import type { Metadata } from "next";
import { Black_Han_Sans, IBM_Plex_Mono, IBM_Plex_Sans_KR } from "next/font/google";
import "./globals.css";

// Display: bold Korean signage type, used only for the wordmark and the seal.
const blackHan = Black_Han_Sans({ weight: "400", subsets: ["latin"], variable: "--font-blackhan" });
// Body: a clean sans that covers Korean and English.
const plexKr = IBM_Plex_Sans_KR({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-plex-kr",
});
// Figures: receipt-style monospace numbers.
const plexMono = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-plex-mono" });

export const metadata: Metadata = {
  title: "FairBite: split the bill to the exact won",
  description:
    "Split restaurant bills fairly in Korean won: equal splits, per-person orders, shared dishes, and a private budget that never leaves your phone.",
  openGraph: {
    title: "FairBite",
    description: "Split the bill to the exact won, fairly and privately.",
    url: "https://fairbite-kohl.vercel.app",
    siteName: "FairBite",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${blackHan.variable} ${plexKr.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
