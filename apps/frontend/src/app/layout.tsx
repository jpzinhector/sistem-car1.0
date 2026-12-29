import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/shared/providers';

export const metadata: Metadata = {
  title: { default: 'SIGF', template: '%s | SIGF' },
  description: 'Sistema Integrado de Gestão de Frotas',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
