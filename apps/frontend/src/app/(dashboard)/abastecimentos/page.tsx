import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/shared/module-placeholder';

export const metadata: Metadata = { title: 'Abastecimentos' };

export default function Page() {
  return (
    <ModulePlaceholder
      title="Abastecimentos"
      description="Registro e conferência de abastecimentos."
    />
  );
}
