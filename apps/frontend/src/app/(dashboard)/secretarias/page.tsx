import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/shared/module-placeholder';

export const metadata: Metadata = { title: 'Secretarias' };

export default function Page() {
  return (
    <ModulePlaceholder title="Secretarias" description="Secretarias e gestores responsáveis." />
  );
}
