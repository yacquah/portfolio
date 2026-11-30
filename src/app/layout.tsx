import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import { Background } from "@/components/background/Background";
import { Footer } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { TerminalProvider } from "@/components/terminal/TerminalProvider";
import { PROFILE } from "@/content/profile";
import { SITE } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  // The name leads every title: it's what recruiters search for.
  title: {
    default: `${PROFILE.name} · ${PROFILE.title}`,
    template: `%s · ${PROFILE.name}`,
  },
  description: `${PROFILE.name}, ${PROFILE.title.toLowerCase()}: full-stack, AI, and systems projects.`,
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-terminal focus:px-3 focus:py-2 focus:font-mono focus:text-sm focus:text-copper"
        >
          Skip to content
        </a>
        <Background />
        <MotionProvider>
          <TerminalProvider>
            <Navbar />
            <main id="main" className="flex flex-1 flex-col">
              {children}
            </main>
            <Footer />
          </TerminalProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
