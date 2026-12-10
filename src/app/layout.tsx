import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="es-AR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#FFFBF5] text-[#1E242B] antialiased selection:bg-[#FFF0EC] selection:text-[#E85D3F]">
        {children}
      </body>
    </html>
  );
}
