import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/shared/module-placeholder';

export const metadata: Metadata = { title: 'Relatórios' };

export default function Page() {
  return (
    <ModulePlaceholder
      title="Relatórios"
      description="Relatórios gerenciais com exportação em PDF e Excel."
    />
  );
}
