import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'sigf:isPublic';

/** Marca a rota como pública (dispensa autenticação). Use com parcimônia. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
