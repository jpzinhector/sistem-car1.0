import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Alert } from '@/components/ui/alert';
import { EmptyState } from '@/components/shared/empty-state';
import { KpiCard } from '@/components/shared/kpi-card';

describe('componentes base', () => {
  it('Alert de erro usa role="alert" (acessibilidade)', () => {
    render(<Alert variant="error">Falha</Alert>);
    expect(screen.getByRole('alert').textContent).toContain('Falha');
  });

  it('EmptyState exibe título e descrição', () => {
    render(<EmptyState title="Nada aqui" description="Sem registros" />);
    expect(screen.getByText('Nada aqui')).toBeDefined();
    expect(screen.getByText('Sem registros')).toBeDefined();
  });

  it('KpiCard mostra traço quando o dado está indisponível', () => {
    render(<KpiCard label="Total de veículos" value={null} />);
    expect(screen.getByText('—')).toBeDefined();
  });
});
