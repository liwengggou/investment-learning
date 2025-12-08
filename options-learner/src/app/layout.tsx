import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Options Strategy Learner - Master Options Trading",
  description:
    "Interactive platform to learn options trading strategies with real-time profit/loss calculators and educational content.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} font-sans antialiased bg-white text-[#37352f] min-h-screen`}
      >
        {/* Navigation - Notion style */}
        <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#e9e9e7]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between h-11 sm:h-12">
              <Link href="/" className="flex items-center gap-2 hover:opacity-70 transition-opacity">
                <span className="text-lg sm:text-xl">📈</span>
                <span className="font-semibold text-[#37352f] text-sm sm:text-base">
                  Options Learner
                </span>
              </Link>

              <div className="flex items-center gap-0.5 sm:gap-1">
                <Link
                  href="/"
                  className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm text-[#6b6b6b] hover:bg-[#f7f6f3] transition-colors"
                >
                  <span>🏠</span>
                  <span className="hidden xs:inline sm:inline">Home</span>
                </Link>
                <Link
                  href="/strategies"
                  className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm text-[#6b6b6b] hover:bg-[#f7f6f3] transition-colors"
                >
                  <span>📊</span>
                  <span className="hidden xs:inline sm:inline">Strategies</span>
                </Link>
                <Link
                  href="/learn"
                  className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm text-[#6b6b6b] hover:bg-[#f7f6f3] transition-colors"
                >
                  <span>📚</span>
                  <span className="hidden xs:inline sm:inline">Learn</span>
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="min-h-[calc(100vh-180px)]">{children}</main>

        {/* Footer - Notion style */}
        <footer className="border-t border-[#e9e9e7] py-6 sm:py-8 mt-12 sm:mt-16 safe-bottom">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center text-[#9b9a97] text-xs sm:text-sm">
            <p>
              ⚠️ Options trading involves significant risk. Educational tool only.
            </p>
            <p className="mt-2">
              Made with 💡 for learning
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
