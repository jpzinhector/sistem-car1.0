import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

const styles = {
  error: { box: 'border-danger/40 bg-red-50 text-danger', Icon: AlertCircle },
  success: { box: 'border-success/40 bg-green-50 text-success', Icon: CheckCircle2 },
  info: { box: 'border-brand-500/40 bg-brand-50 text-brand-700', Icon: Info },
} as const;

interface AlertProps {
  variant?: keyof typeof styles;
  children: React.ReactNode;
  className?: string;
}

/** Mensagens de erro/sucesso/informação. `role` garante leitura por leitores de tela. */
export function Alert({ variant = 'info', children, className }: AlertProps) {
  const { box, Icon } = styles[variant];
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn('flex items-start gap-2 rounded-md border px-3 py-2 text-sm', box, className)}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
