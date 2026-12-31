/**
 * Seed de desenvolvimento. Cria perfis, permissões e matriz de acesso (idempotente).
 * O administrador principal só é criado se SEED_ADMIN_EMAIL e SEED_ADMIN_PASSWORD
 * estiverem definidos no ambiente. Nenhuma credencial é versionada nem exibida.
 * Com `--reset-admin` (npm run db:reset-admin), apenas recupera o acesso do administrador.
 */
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import {
  ALL_PERMISSIONS,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
  type RoleCode,
} from '../src/modules/permissions/permissions.catalog.js';
import { ensureAdmin, readAdminCredentials, resetAdmin } from './seed-admin.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL não definida');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main(): Promise<void> {
  // Valida antes de qualquer escrita no banco.
  const credentials = readAdminCredentials(process.env);

  if (process.argv.includes('--reset-admin')) {
    if (!credentials) throw new Error('Defina SEED_ADMIN_EMAIL e SEED_ADMIN_PASSWORD no .env');
    await resetAdmin(prisma, credentials);
    console.log('Administrador sincronizado com o .env: senha atualizada e conta desbloqueada.');
    return;
  }

  for (const code of ALL_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code },
      update: {},
      create: { code, module: code.split(':')[0] },
    });
  }

  for (const roleCode of Object.keys(ROLE_PERMISSIONS) as RoleCode[]) {
    const role = await prisma.role.upsert({
      where: { code: roleCode },
      update: { name: ROLE_LABELS[roleCode] },
      create: { code: roleCode, name: ROLE_LABELS[roleCode] },
    });
    const permissions = await prisma.permission.findMany({
      where: { code: { in: [...ROLE_PERMISSIONS[roleCode]] } },
    });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: permissions.map((p) => ({ roleId: role.id, permissionId: p.id })),
    });
  }

  if (credentials) {
    const { created, warnings } = await ensureAdmin(prisma, credentials);
    console.log(
      created
        ? 'Administrador principal criado.'
        : 'Administrador principal já existe: conta não alterada.',
    );
    for (const warning of warnings) console.warn(`ATENÇÃO: ${warning}.`);
    if (warnings.length > 0) {
      console.warn('Para aplicar as credenciais do .env, execute: npm run db:reset-admin');
    }
  } else {
    console.log('SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD não definidos: nenhum usuário criado.');
  }
  console.log('Seed concluído: perfis e permissões atualizados.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
