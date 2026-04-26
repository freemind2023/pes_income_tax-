import type { Metadata } from "next";
import { Noto_Sans } from "next/font/google";
import "./globals.css";

const notoSans = Noto_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: "Income Tax e-Filing Simulation | EdTech Platform",
  description: "Practice Income Tax e-Filing in a safe simulated environment. Mentors assign scenarios, students file returns and get scored.",
  keywords: "income tax, ITR filing, e-filing, simulation, EdTech, tax learning",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={notoSans.variable}>
      <body className="antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
