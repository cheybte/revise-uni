import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { Niveau } from '../generated/prisma/client.js';
import { CatalogueService } from './catalogue.service.js';

// Les routes de lecture de l'arborescence
@Controller()
export class CatalogueController {
  constructor(private readonly catalogueService: CatalogueService) {}

  // GET /api/v1/facultes
  @Get('facultes')
  listerFacultes() {
    return this.catalogueService.listerFacultes();
  }

  // GET /api/v1/facultes/economie?niveau=licence
  @Get('facultes/:slug')
  trouverFaculte(
    @Param('slug') slug: string,
    @Query('niveau') niveau?: string,
  ) {
    let niveauValide: Niveau | undefined;
    if (niveau) {
      const enMajuscules = niveau.toUpperCase();
      if (enMajuscules !== 'LICENCE' && enMajuscules !== 'MASTER') {
        throw new BadRequestException(
          'Le niveau doit être « licence » ou « master »',
        );
      }
      niveauValide = enMajuscules;
    }
    return this.catalogueService.trouverFaculte(slug, niveauValide);
  }

  // GET /api/v1/specialites/1?semestre=3
  @Get('specialites/:id')
  trouverSpecialite(
    @Param('id', ParseIntPipe) id: number,
    @Query('semestre', new ParseIntPipe({ optional: true })) semestre?: number,
  ) {
    if (semestre !== undefined && (semestre < 1 || semestre > 6)) {
      throw new BadRequestException('Le semestre doit être entre 1 et 6');
    }
    return this.catalogueService.trouverSpecialite(id, semestre);
  }

  // GET /api/v1/matieres/1
  @Get('matieres/:id')
  trouverMatiere(@Param('id', ParseIntPipe) id: number) {
    return this.catalogueService.trouverMatiere(id);
  }
}