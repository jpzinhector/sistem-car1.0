import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/shared/module-placeholder';

export const metadata: Metadata = { title: 'Manutenções' };

export default function Page() {
  return (
    <ModulePlaceholder
      title="Manutenções"
      description="Solicitação, autorização e liberação de veículos."
    />
  );
}
