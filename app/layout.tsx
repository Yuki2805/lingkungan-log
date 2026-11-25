import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LingkunganLog',
  description:
    'Catatan kegiatan lingkungan dan layanan laporan warga Lingkungan 3, Perumnas Kerasaan.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900 text-base leading-relaxed">
        {children}
      </body>
    </html>
  );
}
