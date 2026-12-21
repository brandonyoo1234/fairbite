import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
