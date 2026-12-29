import type { Metadata } from 'next';
import { Alert } from '@/components/ui/alert';
import { KpiCard } from '@/components/shared/kpi-card';

export const metadata: Metadata = { title: 'Dashboard' };

/** Indicadores previstos no PRD (7.12). Valores indisponíveis até a implementação dos módulos. */
const SECTIONS: { title: string; items: string[] }[] = [
  {
    title: 'Frota',
    items: ['Total de veículos', 'Disponíveis', 'Em uso', 'Em manutenção', 'Inativos'],
  },
  {
    title: 'Financeiro',
    items: ['Gastos do mês', 'Abastecimento', 'Manutenção', 'Despesas avulsas'],
  },
  {
    title: 'Operacional',
    items: ['Viagens do mês', 'Quilômetros percorridos', 'Abastecimentos', 'Manutenções pendentes'],
  },
  {
    title: 'Alertas',
    items: [
      'Documentos a vencer',
      'Manutenções pendentes',
      'Abastecimentos aguardando conferência',
      'Multas pendentes',
    ],
  },
];

export default function DashboardPage() {
  return (
    <section aria-labelledby="page-title" className="space-y-6">
      <div>
        <h1 id="page-title" className="text-2xl font-semibold">
          Dashboard
        </h1>
        <p className="text-sm text-muted">Visão geral da frota.</p>
      </div>

      <Alert variant="info">
        Os indicadores serão calculados quando os módulos de negócio forem implementados. Nenhum
        dado é exibido por enquanto.
      </Alert>

      {SECTIONS.map((section) => (
        <div key={section.title}>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
            {section.title}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {section.items.map((label) => (
              <KpiCard key={label} label={label} value={null} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
