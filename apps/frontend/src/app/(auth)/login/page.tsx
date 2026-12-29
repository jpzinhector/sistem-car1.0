import type { Metadata } from 'next';
import Link from 'next/link';
import { LoginForm } from '@/features/auth/components/login-form';

export const metadata: Metadata = { title: 'Entrar' };

export default function LoginPage() {
  return (
    <>
      <h2 className="mb-4 text-lg font-semibold">Acesso ao sistema</h2>
      <LoginForm />
      <p className="mt-4 text-center text-sm">
        <Link href="/recuperar-senha" className="text-brand-600 underline">
          Esqueci minha senha
        </Link>
      </p>
    </>
  );
}
