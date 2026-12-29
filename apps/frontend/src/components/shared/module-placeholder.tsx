import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';

interface ModulePlaceholderProps {
  title: string;
  description: string;
}

/**
 * Página de módulo ainda NÃO implementado. Não exibe dados fictícios:
 * apenas informa o estado real do desenvolvimento.
 */
export function ModulePlaceholder({ title, description }: ModulePlaceholderProps) {
  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title" className="mb-1 text-2xl font-semibold">
        {title}
      </h1>
      <p className="mb-6 text-sm text-muted">{description}</p>
      <Card>
        <CardContent>
          <EmptyState
            title="Módulo em desenvolvimento"
            description="A estrutura está preparada, mas as funcionalidades deste módulo ainda não foram implementadas."
          />
        </CardContent>
      </Card>
    </section>
  );
}
