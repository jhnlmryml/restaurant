import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geist = localFont({src: "../public/fonts/geist-latin.woff2", variable: "--font-geist-sans", weight: "100 900", display: "swap"});

export const metadata: Metadata = {
  title: {default: "SALOOB — Filipino Kitchen", template: "%s | SALOOB"},
  description: "A Filipino table in Manila. Discover the dishes, order a feast, or book a seat at SALOOB.",
  icons: {icon:"/saloob_icon.svg"},
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" className={geist.variable}><body>{children}</body></html>;
}
