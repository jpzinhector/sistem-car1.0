'use client';

import { useQuery } from '@tanstack/react-query';
import { authService } from './auth-service';

/** Usuário autenticado (consulta /auth/me). Redireciona via proxy/401 quando sem sessão. */
export function useSession() {
  return useQuery({
    queryKey: ['session'],
    queryFn: authService.me,
    retry: false,
    staleTime: 60_000,
  });
}
