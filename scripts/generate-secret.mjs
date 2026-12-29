import { randomBytes } from 'node:crypto';

// Gera um segredo forte (64 caracteres base64url) para JWT_ACCESS_SECRET.
console.log(randomBytes(48).toString('base64url'));
