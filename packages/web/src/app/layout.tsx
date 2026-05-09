import type { Metadata } from "next";
import { Inter, Playfair_Display, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Velor Nuit — Travel Photography Platform",
    template: "%s | Velor Nuit",
  },
  description:
    "Discover and share travel photography with real trip intelligence — GPS pins, EXIF data, crowd levels, and itinerary building.",
  keywords: ["travel photography", "travel planning", "itinerary", "EXIF", "map discovery"],
  openGraph: {
    title: "Velor Nuit",
    description: "Where beautiful travel photos become actionable trip intelligence.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${jetbrains.variable}`}>
      <body className="bg-vn-bg text-vn-text antialiased">
        <QueryProvider>{children}</QueryProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#131318",
              color: "#F0EDE8",
              border: "1px solid #2A2A35",
              borderRadius: "12px",
              fontFamily: "var(--font-inter)",
            },
            success: { iconTheme: { primary: "#4CAF82", secondary: "#131318" } },
            error: { iconTheme: { primary: "#E05C5C", secondary: "#131318" } },
          }}
        />
      </body>
    </html>
  );
}
