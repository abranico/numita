import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Numita — Aprendé Lengua de Señas Argentina",
  description:
    "No memorices señas, aprendé a comunicarte. Plataforma educativa de Lengua de Señas Argentina (LSA) basada en Comprehensible Input y práctica interactiva.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR" className={`${jakarta.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[#FFFBF5] text-[#1E242B] antialiased selection:bg-[#FFF0EC] selection:text-[#E85D3F]">
        {children}
      </body>
    </html>
  );
}
