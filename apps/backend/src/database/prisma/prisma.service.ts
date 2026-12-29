import { Global, Injectable, Logger, Module, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client.js';
import { AppConfigService } from '../../config/app-config.service.js';

/**
 * Único ponto de acesso ao banco. Consultas devem ficar nos services de cada
 * módulo (ou em repositórios do módulo, quando a complexidade justificar).
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(config: AppConfigService) {
    super({ adapter: new PrismaPg({ connectionString: config.get('DATABASE_URL') }) });
  }

  async onModuleInit(): Promise<void> {
    // Com o adapter-pg a conexão é preguiçosa: valida com uma consulta real.
    // Não derruba a aplicação; o healthcheck reporta o banco como indisponível.
    if (await this.isHealthy()) {
      this.logger.log('PostgreSQL acessível');
    } else {
      this.logger.error('PostgreSQL inacessível — verifique DATABASE_URL e o serviço do banco');
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }

  async isHealthy(): Promise<boolean> {
    try {
      await this.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
