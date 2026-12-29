import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/shared/module-placeholder';

export const metadata: Metadata = { title: 'Auditoria' };

export default function Page() {
  return <ModulePlaceholder title="Auditoria" description="Trilha de auditoria das operações." />;
}
