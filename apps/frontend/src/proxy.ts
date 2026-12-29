import { NextResponse, type NextRequest } from 'next/server';
import { ACCESS_COOKIE } from '@/lib/config';

/**
 * Proteção de rotas (camada de conveniência). Next.js 16 renomeou `middleware.ts` para `proxy.ts`.
 *
 * ATENÇÃO: verifica apenas a PRESENÇA do cookie de acesso para redirecionar ao login.
 * A autorização real (token válido, permissões e escopo por secretaria) é feita no backend.
 */
const PUBLIC_PATHS = ['/login', '/recuperar-senha'];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
  const hasSession = request.cookies.has(ACCESS_COOKIE);

  if (!isPublic && !hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
  if (isPublic && hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    url.search = '';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)'],
};
