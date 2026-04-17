import type { Metadata } from "next";
import { Geologica, Lexend } from "next/font/google";
import "./globals.css";

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-lexend",
  display: "swap",
});

const geologica = Geologica({
  subsets: ["latin"],
  variable: "--font-geologica",
  display: "swap",
});

export const metadata: Metadata = {
  title: "OptOutOne — Remove your data from brokers",
  description:
    "Landing, sign up, and privacy dashboard: scan where your information appears and start opt-out requests.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${lexend.variable} ${geologica.variable}`}>
      <body className="font-sans antialiased bg-oo-canvas text-zinc-900">{children}</body>
    </html>
  );
}
