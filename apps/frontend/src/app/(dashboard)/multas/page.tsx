import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/shared/module-placeholder';

export const metadata: Metadata = { title: 'Multas' };

export default function Page() {
  return <ModulePlaceholder title="Multas" description="Registro e acompanhamento de multas." />;
}
