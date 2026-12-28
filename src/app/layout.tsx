import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { OpenGroundsProvider } from "@/lib/store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ToastContainer } from "@/components/Toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "OpenGrounds — Find Your Ground. Book Your Game.",
  description:
    "Discover and book school grounds, college courts, and sports facilities in Ahmedabad.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-[#071021] text-white antialiased`}>
        <OpenGroundsProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <ToastContainer />
        </OpenGroundsProvider>
      </body>
    </html>
  );
}
