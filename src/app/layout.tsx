import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import HeaderWrapper from "@/components/HeaderWrapper";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Posto Aí — Avalie postos de gasolina",
  description:
    "Encontre, avalie e compare postos de gasolina. Notas de combustível, atendimento e conveniência.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.className} antialiased bg-gray-50`}>
        <HeaderWrapper />
        <main>{children}</main>
      </body>
    </html>
  );
}
