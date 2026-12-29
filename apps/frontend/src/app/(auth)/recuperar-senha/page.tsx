import type { Metadata } from 'next';
import Link from 'next/link';
import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form';

export const metadata: Metadata = { title: 'Recuperar senha' };

export default function ForgotPasswordPage() {
  return (
    <>
      <h2 className="mb-1 text-lg font-semibold">Recuperar senha</h2>
      <p className="mb-4 text-sm text-muted">
        Informe seu e-mail para receber as instruções de redefinição.
      </p>
      <ForgotPasswordForm />
      <p className="mt-4 text-center text-sm">
        <Link href="/login" className="text-brand-600 underline">
          Voltar ao login
        </Link>
      </p>
    </>
  );
}
