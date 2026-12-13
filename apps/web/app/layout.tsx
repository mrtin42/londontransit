import type { Metadata } from "next";
import { Doto, Geist_Mono, Ubuntu } from "next/font/google";
import Navbar from "./navbar";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
config.autoAddCss = false; // Prevent FontAwesome from adding its own CSS
import "./globals.css";
import Footer from "./footer";

const u = Ubuntu({
  variable: "--font-ubuntu",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

// the departure board's dots
const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin"],
  axes: ["ROND"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LondonTransit",
  description: "Next stop: Your server.",
  openGraph: {
    title: "LondonTransit",
    description: "Next stop: Your server — LondonTransit brings live Transport for London data to your Discord server.",
  },
  twitter: {
    title: "LondonTransit",
    description: "Next stop: Your server — LondonTransit brings live Transport for London data to your Discord server.",
  },
};

export const viewport = {
  themeColor: "#060025",
  width: "device-width",
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="bg-background">
      <body
        className={`${u.variable} ${geistMono.variable} ${doto.variable} font-sans antialiased bg-background text-foreground`}
      >
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
