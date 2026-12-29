import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/shared/module-placeholder';

export const metadata: Metadata = { title: 'Usuários' };

export default function Page() {
  return <ModulePlaceholder title="Usuários" description="Usuários, perfis e permissões." />;
}
