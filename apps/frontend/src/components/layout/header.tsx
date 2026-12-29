'use client';

import { LogOut, Menu } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { authService } from '@/features/auth/auth-service';
import { ROLE_LABELS, type SessionUser } from '@/types/auth';

interface HeaderProps {
  user: SessionUser;
  onOpenMenu: () => void;
}

export function Header({ user, onOpenMenu }: HeaderProps) {
  const router = useRouter();

  async function logout() {
    try {
      await authService.logout();
    } finally {
      router.replace('/login');
      router.refresh();
    }
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-line bg-surface px-4 md:px-6">
      <Button
        variant="ghost"
        size="sm"
        className="md:hidden"
        onClick={onOpenMenu}
        aria-label="Abrir menu"
      >
        <Menu className="size-5" aria-hidden />
      </Button>
      <div className="hidden md:block" />
      <div className="flex items-center gap-4">
        <div className="text-right leading-tight">
          <p className="text-sm font-medium">{user.name}</p>
          <p className="text-xs text-muted">{ROLE_LABELS[user.role]}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={logout}>
          <LogOut className="size-4" aria-hidden />
          Sair
        </Button>
      </div>
    </header>
  );
}
