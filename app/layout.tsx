import type { Metadata, Viewport } from 'next';
import { Bodoni_Moda, Inter_Tight } from 'next/font/google';
import { siteConfig } from '@/config/siteConfig';
import './globals.css';

const bodoni = Bodoni_Moda({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-bodoni',
  display: 'swap',
});

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-inter-tight',
  display: 'swap',
});

const { brand, contact, services } = siteConfig;
const location = `${contact.address.district}, ${contact.address.city}`;
// Derivado do config: renomear ou acrescentar um serviço atualiza o SEO sozinho.
const serviceNames = services.map((s) => s.name).join(', ');

export const metadata: Metadata = {
  title: `${brand.name} | ${location}`,
  description: `${brand.tagline} ${serviceNames} em ${location}.`,
  openGraph: {
    title: brand.name,
    description: brand.tagline,
    locale: 'pt_BR',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#0A0A0A',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${bodoni.variable} ${interTight.variable}`}>
      <body>{children}</body>
    </html>
  );
}
