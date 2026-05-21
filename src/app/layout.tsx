import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Baloto AI Casino Host",
  description: "A cinematic AI-guided Baloto casino host experience.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-950 text-white">{children}</body>
    </html>
  );
}
