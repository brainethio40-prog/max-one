import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { RegisterSW } from "@/components/RegisterSW";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-plus-jakarta",
});

const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  variable: "--font-fraunces",
});

export const metadata: Metadata = {
  title: "MAX ONE",
  description: "Private business management for companies, projects, people and finance.",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "MAX ONE", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0c1018",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${jakarta.variable} ${fraunces.variable} font-sans antialiased`}>
        <RegisterSW />
        {children}
      </body>
    </html>
  );
}
