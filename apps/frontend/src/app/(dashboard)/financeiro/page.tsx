import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/shared/module-placeholder';

export const metadata: Metadata = { title: 'Financeiro' };

export default function Page() {
  return (
    <ModulePlaceholder
      title="Financeiro"
      description="Despesas da frota: abastecimentos, manutenções e avulsas."
    />
  );
}
