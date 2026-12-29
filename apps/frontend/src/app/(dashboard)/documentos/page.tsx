import type { Metadata } from 'next';
import { ModulePlaceholder } from '@/components/shared/module-placeholder';

export const metadata: Metadata = { title: 'Documentos' };

export default function Page() {
  return (
    <ModulePlaceholder
      title="Documentos"
      description="CRLV, licenciamento, seguro e alertas de vencimento."
    />
  );
}
