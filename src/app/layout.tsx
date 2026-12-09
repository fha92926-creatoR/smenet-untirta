import type { Metadata } from "next";
import { EB_Garamond, Spectral } from "next/font/google";
import "./globals.css";

const spectral = Spectral({
  variable: "--font-perpetua-web",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SMENET UNTIRTA Student Chapter | Platform Digital",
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
      className={`${spectral.variable} ${ebGaramond.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF9F6] text-[#1A232B]">
        {children}
      </body>
    </html>
  );
}
