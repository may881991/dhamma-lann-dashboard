import type { Metadata } from "next";
import { Inter, Lora, Noto_Sans_Myanmar } from "next/font/google";
import { Providers } from "@/components/shared/providers";
import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const lora = Lora({ subsets: ["latin"], variable: "--font-serif" });
const myanmar = Noto_Sans_Myanmar({ subsets: ["myanmar"], weight: ["400", "500", "600"], variable: "--font-myanmar" });

export const metadata: Metadata = {
  title: { default: "Dhamma Lann Connect", template: "%s · Dhamma Lann Connect" },
  description: "Connecting Dhamma Lann's branches, members, events and Dhamma learning across Myanmar and around the world.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${lora.variable} ${myanmar.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen font-sans" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
