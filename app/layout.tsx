import type { Metadata } from "next";
import localFont from "next/font/local";
import GlobalPageTransition from "../components/GlobalPageTransition";
import { ConceptNoticeProvider } from "../components/ConceptNoticeDialog";
import "./globals.css";
import SplashCursor from "@/components/SplashCursor";

const geist = localFont({ src: "../public/fonts/geist-latin.woff2", variable: "--font-geist-sans", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  title: { default: "SALOOB — Filipino Kitchen", template: "%s | SALOOB" },
  description: "A Filipino table in Pampanga, Philippines. Discover the dishes and explore the dining room at SALOOB.",
  icons: { icon: "/saloob_icon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" className={geist.variable}>
    <body className="select-none">
          <SplashCursor
        rainbow={false}
        colors={["aaaaaa"]}
        size={0.2}
        force={1.66}
        swirl={7}
        trail={0.6}
        clickSplash
        colorSpeed={3}
        intensity={0.8}
        momentum={2}
        shading={1}
        glow={0.012}
        quality="high"
        intro
        contained={false}
      />
    <ConceptNoticeProvider>
      <GlobalPageTransition>{children}</GlobalPageTransition>
    </ConceptNoticeProvider>
  </body></html>;
}
