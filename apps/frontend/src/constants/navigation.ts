import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  BarChart3,
  Building2,
  Car,
  FileText,
  Fuel,
  LayoutDashboard,
  Route,
  ScrollText,
  Users,
  UserSquare2,
  Wallet,
  Wrench,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Permissão necessária para exibir o item (a validação real ocorre no backend). */
  permission: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, permission: 'dashboard:read' },
  { label: 'Veículos', href: '/veiculos', icon: Car, permission: 'vehicles:read' },
  { label: 'Motoristas', href: '/motoristas', icon: UserSquare2, permission: 'drivers:read' },
  { label: 'Secretarias', href: '/secretarias', icon: Building2, permission: 'departments:read' },
  { label: 'Viagens', href: '/viagens', icon: Route, permission: 'trips:read' },
  { label: 'Abastecimentos', href: '/abastecimentos', icon: Fuel, permission: 'fueling:read' },
  { label: 'Manutenções', href: '/manutencoes', icon: Wrench, permission: 'maintenance:read' },
  { label: 'Financeiro', href: '/financeiro', icon: Wallet, permission: 'finance:read' },
  { label: 'Documentos', href: '/documentos', icon: FileText, permission: 'documents:read' },
  { label: 'Multas', href: '/multas', icon: AlertTriangle, permission: 'fines:read' },
  { label: 'Usuários', href: '/usuarios', icon: Users, permission: 'users:read' },
  { label: 'Auditoria', href: '/auditoria', icon: ScrollText, permission: 'audit:read' },
  { label: 'Relatórios', href: '/relatorios', icon: BarChart3, permission: 'reports:read' },
];

export const APP_NAME = 'SIGF';
export const APP_FULL_NAME = 'Sistema Integrado de Gestão de Frotas';
