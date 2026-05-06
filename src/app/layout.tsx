import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KODEX OTM 배당 대시보드",
  description: "KODEX 미국나스닥100데일리커버드콜OTM #494300 월배당 정보",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
