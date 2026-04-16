import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "金融市场晨间看板",
  description: "每天早上 8 点更新的金融市场看板 MVP",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
