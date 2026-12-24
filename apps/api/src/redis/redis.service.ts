import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Redis } from 'ioredis';

// Connexion à Redis : on y garde les données temporaires (codes OTP, 5 minutes)
@Injectable()
export class RedisService extends Redis implements OnModuleDestroy {
  constructor() {
    super(process.env.REDIS_URL ?? 'redis://localhost:6379');
  }

  async onModuleDestroy() {
    await this.quit();
  }
}