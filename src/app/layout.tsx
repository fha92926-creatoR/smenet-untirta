import type { Metadata } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SMENET UNTIRTA Student Chapter | Platform Digital (Prototipe)",
    template: "%s | SMENET UNTIRTA Student Chapter",
  },
  description:
    "Platform informasi kegiatan, publikasi teknis, kepengurusan, dan kemitraan SMENET UNTIRTA Student Chapter (Society for Mining, Metallurgy & Exploration).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${instrumentSerif.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF9F6] text-[#1A232B]">
        {children}
      </body>
    </html>
  );
}
