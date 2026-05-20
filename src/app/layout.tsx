import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import MESLayout from "./layouts/MESLayout";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MES Portal",
  description: "Manufacturing Execution System Portal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="dark">
      <body className={inter.className}>
        <MESLayout>{children}</MESLayout>
      </body>
    </html>
  );
}
