import { DM_Sans, Syne } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar.jsx";
import { AppProvider } from "./context/AppContex";
import { Toaster } from "sonner";
import { AnimatePresence } from "framer-motion";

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
        <AnimatePresence>
          <AppProvider>
            <Navbar />
            <Toaster richColors />
            {children}
          </AppProvider>
        </AnimatePresence>
      </body>
    </html>
  );
}
