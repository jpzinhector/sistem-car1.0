import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/shared/module-placeholder';

export const metadata: Metadata = { title: 'Veículos' };

export default function Page() {
  return (
    <ModulePlaceholder title="Veículos" description="Cadastro e situação operacional da frota." />
  );
}
