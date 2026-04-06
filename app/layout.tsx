import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Curriculo com IA",
  description: "Crie e adapte seu curriculo com IA."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
