import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

// Le service qui donne accès à la base de données dans toute l'API
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL,
    });
    super({ adapter });
  }

  // Au démarrage de l'API : connexion à PostgreSQL
  async onModuleInit() {
    await this.$connect();
  }

  // À l'arrêt de l'API : déconnexion propre
  async onModuleDestroy() {
    await this.$disconnect();
  }
}