'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useSession } from '@/features/auth/use-session';
import { ApiError } from '@/lib/api-client';
import { Header } from './header';
import { Sidebar } from './sidebar';

/** Estrutura do painel: navegação lateral, cabeçalho com usuário e área de conteúdo. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: user, error, isPending, refetch } = useSession();

  const unauthorized = error instanceof ApiError && error.status === 401;
  useEffect(() => {
    if (unauthorized) router.replace('/login');
  }, [unauthorized, router]);

  if (isPending || unauthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted">
        <Spinner className="size-6" label="Carregando sessão" />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="mx-auto max-w-md p-6">
        <Alert variant="error">
          Não foi possível carregar sua sessão. Verifique a conexão com o servidor.
        </Alert>
        <Button className="mt-4" onClick={() => refetch()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 md:block">
        <div className="sticky top-0 h-screen">
          <Sidebar permissions={user.permissions} />
        </div>
      </aside>

      {menuOpen ? (
        <div
          className="fixed inset-0 z-40 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <button
            className="absolute inset-0 bg-black/40"
            aria-label="Fechar menu"
            onClick={() => setMenuOpen(false)}
          />
          <div className="relative h-full w-64">
            <Sidebar permissions={user.permissions} onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <Header user={user} onOpenMenu={() => setMenuOpen(true)} />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
