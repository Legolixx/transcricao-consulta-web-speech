import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Transcrição de Consulta — Web Speech API",
  description:
    "Protótipo de transcrição de consultas médicas em pt-BR usando a Web Speech API do navegador.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
