import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/shared/module-placeholder';

export const metadata: Metadata = { title: 'Viagens' };

export default function Page() {
  return (
    <ModulePlaceholder title="Viagens" description="Saídas, retornos e histórico de utilização." />
  );
}
