/**
 * Seed de desenvolvimento. Cria perfis, permissões e matriz de acesso (idempotente).
 * Um administrador principal FICTÍCIO só é criado se SEED_ADMIN_EMAIL e
 * SEED_ADMIN_PASSWORD estiverem definidos no ambiente. Nenhuma credencial é versionada.
 */
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'argon2';
import { PrismaClient } from '../src/generated/prisma/client.js';
import {
  ALL_PERMISSIONS,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
  type RoleCode,
} from '../src/modules/permissions/permissions.catalog.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL não definida');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main(): Promise<void> {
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

  const email = process.env.SEED_ADMIN_EMAIL?.toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password) {
    const role = await prisma.role.findUniqueOrThrow({ where: { code: 'SUPER_ADMIN' } });
    await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        name: 'Administrador (seed)',
        email,
        passwordHash: await hash(password),
        roleId: role.id,
      },
    });
    console.log(`Administrador principal de desenvolvimento garantido: ${email}`);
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
