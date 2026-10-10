import { DM_Sans, Syne } from "next/font/google";
import "./globals.css";

const SyneFont = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
});

const DM_SansFont = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata = {
  title: "StoreIt",
  description: "Cloud storage alternative",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${SyneFont.variable} ${DM_SansFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}