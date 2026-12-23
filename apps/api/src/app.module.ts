import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CatalogueModule } from './catalogue/catalogue.module.js';
import { DocumentsModule } from './documents/documents.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [PrismaModule, CatalogueModule, DocumentsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}