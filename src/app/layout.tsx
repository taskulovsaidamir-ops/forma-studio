import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Forma Studio — Конструктор сайтов и Мини-CMS",
  description:
    "Профессиональный визуальный конструктор сайтов, адаптивные стили Desktop/Tablet/Mobile, WebP-медиа, Chrome-блоки и автономный ZIP-экспорт.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Newsreader:ital,wght@0,400;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0E1013] text-[#F3F4F6] antialiased selection:bg-[#E85D2A]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
