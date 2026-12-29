import { API_URL } from './config';

/** Formato padronizado de erro retornado pela API. */
export interface ApiErrorBody {
  statusCode: number;
  message: string;
  details?: unknown;
  requestId?: string;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Cliente HTTP único. Cookies httpOnly são enviados via `credentials: include`. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });

  if (!response.ok) {
    let body: Partial<ApiErrorBody> = {};
    try {
      body = (await response.json()) as ApiErrorBody;
    } catch {
      /* resposta sem corpo JSON */
    }
    throw new ApiError(
      response.status,
      body.message ?? 'Erro inesperado. Tente novamente.',
      body.details,
    );
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
