import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

export const metadata: Metadata = {
  title: "Express MySQL request flow",
  description:
    "Interactive flow diagram of a React, Node.js, Express and MySQL app. Pick a request (success, 401, 400 or 500), step through it and watch the path light up from React to the database and back, with the matching code for each step.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="hi-Latn" className={figtree.variable}>
      <body>{children}</body>
    </html>
  );
}
