import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/shared/module-placeholder';

export const metadata: Metadata = { title: 'Motoristas' };

export default function Page() {
  return (
    <ModulePlaceholder title="Motoristas" description="Cadastro de motoristas por secretaria." />
  );
}
