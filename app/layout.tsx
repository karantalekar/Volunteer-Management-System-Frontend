import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Helping Hands Foundation",
  description:
    "AI-powered volunteer information management system for Helping Hands Foundation — connecting volunteers, managing events, and driving social impact.",
  keywords: ["NGO", "volunteer", "Helping Hands", "social impact", "events"],
  authors: [{ name: "Helping Hands Foundation" }],
  icons: {
    icon: "/App_Logo.png",
    shortcut: "/App_Logo.png",
    apple: "/App_Logo.png",
  },
  openGraph: {
    title: "Helping Hands Foundation",
    description:
      "AI-powered volunteer information management system for Helping Hands Foundation.",
    images: [
      {
        url: "/App_Logo.png",
        alt: "Helping Hands Foundation logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Helping Hands Foundation",
    description:
      "AI-powered volunteer information management system for Helping Hands Foundation.",
    images: ["/App_Logo.png"],
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#2563eb",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        <Providers>
          {children}
          <Toaster position="top-right" richColors />
        </Providers>
      </body>
    </html>
  );
}
