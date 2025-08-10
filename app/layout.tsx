import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Biblioteca de Prompts – Versión Pro',
  description: 'Búsqueda, filtros, favoritos, copia y exportación.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="dark">
      <body>{children}</body>
    </html>
  );
}
