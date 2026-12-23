import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { DocumentsService } from './documents.service.js';

@Controller()
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  // GET /api/v1/matieres/1/documents
  @Get('matieres/:id/documents')
  documentsDeMatiere(@Param('id', ParseIntPipe) id: number) {
    return this.documentsService.documentsDeMatiere(id);
  }
}