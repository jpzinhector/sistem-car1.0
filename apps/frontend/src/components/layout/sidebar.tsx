'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Car } from 'lucide-react';
import { APP_NAME, NAV_ITEMS } from '@/constants/navigation';
import { cn } from '@/lib/utils';

interface SidebarProps {
  permissions: readonly string[];
  /** Fecha o menu (modo móvel) ao navegar. */
  onNavigate?: () => void;
}

export function Sidebar({ permissions, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const items = NAV_ITEMS.filter((item) => permissions.includes(item.permission));

  return (
    <nav aria-label="Navegação principal" className="flex h-full flex-col bg-brand-900 text-white">
      <div className="flex h-16 items-center gap-2 border-b border-white/10 px-5">
        <Car className="size-5" aria-hidden />
        <span className="text-lg font-semibold tracking-wide">{APP_NAME}</span>
      </div>
      <ul className="flex-1 space-y-1 overflow-y-auto p-3">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                  active ? 'bg-white/15 font-medium' : 'text-white/80 hover:bg-white/10',
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
