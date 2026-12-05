import { DM_Sans, Syne } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar.jsx";
import { AppProvider } from "@/lib/context/AppContex";
import { Toaster } from "sonner";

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
      <body>
        <AppProvider>
          <Navbar />
          <Toaster richColors />

          {children}
        </AppProvider>
      </body>
    </html>
  );
}
