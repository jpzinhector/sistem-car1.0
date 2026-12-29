import { Card, CardContent } from '@/components/ui/card';

interface KpiCardProps {
  label: string;
  /** Valor formatado. `null` indica dado ainda indisponível (módulo não implementado). */
  value: string | null;
}

export function KpiCard({ label, value }: KpiCardProps) {
  return (
    <Card>
      <CardContent>
        <p className="text-sm text-muted">{label}</p>
        <p className="mt-1 text-2xl font-semibold" aria-label={value ?? 'Indisponível'}>
          {value ?? '—'}
        </p>
      </CardContent>
    </Card>
  );
}
