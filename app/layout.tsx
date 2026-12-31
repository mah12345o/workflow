import type { Metadata } from "next";
import { Figtree, Geist_Mono } from "next/font/google";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
// Geist Mono has no arrows. Without the adjusted fallback they come from another monospace font, at the right width.
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", adjustFontFallback: false });

export const metadata: Metadata = {
  title: "Request and response",
  description:
    "Interactive flow diagram of a React, API Gateway, Express and MySQL app. Follow a request to the database and back, look inside the Gateway's CORS, route, token and proxy steps, and see the code that runs at each one.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
