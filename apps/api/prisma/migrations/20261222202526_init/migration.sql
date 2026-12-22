-- CreateEnum
CREATE TYPE "Niveau" AS ENUM ('LICENCE', 'MASTER');

-- CreateEnum
CREATE TYPE "TypeDocument" AS ENUM ('COURS', 'DEVOIR', 'EXAMEN', 'RATTRAPAGE', 'CORRECTION');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ETUDIANT', 'ADMIN', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "Langue" AS ENUM ('fr', 'ar');

-- CreateTable
CREATE TABLE "faculte" (
    "id" SERIAL NOT NULL,
    "nom" VARCHAR(150) NOT NULL,
    "slug" VARCHAR(160) NOT NULL,
    "ordre" SMALLINT NOT NULL DEFAULT 0,
    "cree_le" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "faculte_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "specialite" (
    "id" SERIAL NOT NULL,
    "faculte_id" INTEGER NOT NULL,
    "niveau" "Niveau" NOT NULL,
    "nom" VARCHAR(150) NOT NULL,
    "slug" VARCHAR(160) NOT NULL,

    CONSTRAINT "specialite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matiere" (
    "id" SERIAL NOT NULL,
    "specialite_id" INTEGER NOT NULL,
    "semestre" SMALLINT NOT NULL,
    "code" VARCHAR(20),
    "nom" VARCHAR(200) NOT NULL,

    CONSTRAINT "matiere_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document" (
    "id" SERIAL NOT NULL,
    "matiere_id" INTEGER NOT NULL,
    "type" "TypeDocument" NOT NULL,
    "titre" VARCHAR(200) NOT NULL,
    "annee_universitaire" CHAR(9),
    "cle_stockage" VARCHAR(300) NOT NULL,
    "taille_octets" INTEGER NOT NULL,
    "est_publie" BOOLEAN NOT NULL DEFAULT true,
    "correction_de_id" INTEGER,
    "cree_par" INTEGER,
    "cree_le" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "utilisateur" (
    "id" SERIAL NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "mot_de_passe_hache" VARCHAR(255) NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'ETUDIANT',
    "est_actif" BOOLEAN NOT NULL DEFAULT true,
    "langue" "Langue" NOT NULL DEFAULT 'fr',
    "cree_le" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "derniere_connexion" TIMESTAMPTZ,

    CONSTRAINT "utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session_refresh" (
    "id" UUID NOT NULL,
    "utilisateur_id" INTEGER NOT NULL,
    "jeton_hache" CHAR(64) NOT NULL,
    "expire_le" TIMESTAMPTZ NOT NULL,
    "revoque" BOOLEAN NOT NULL DEFAULT false,
    "cree_le" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "session_refresh_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consultation" (
    "id" BIGSERIAL NOT NULL,
    "utilisateur_id" INTEGER NOT NULL,
    "document_id" INTEGER NOT NULL,
    "date" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "consultation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "faculte_slug_key" ON "faculte"("slug");

-- CreateIndex
CREATE INDEX "specialite_faculte_id_niveau_idx" ON "specialite"("faculte_id", "niveau");

-- CreateIndex
CREATE UNIQUE INDEX "specialite_faculte_id_niveau_slug_key" ON "specialite"("faculte_id", "niveau", "slug");

-- CreateIndex
CREATE INDEX "matiere_specialite_id_semestre_idx" ON "matiere"("specialite_id", "semestre");

-- CreateIndex
CREATE UNIQUE INDEX "document_cle_stockage_key" ON "document"("cle_stockage");

-- CreateIndex
CREATE UNIQUE INDEX "document_correction_de_id_key" ON "document"("correction_de_id");

-- CreateIndex
CREATE INDEX "document_matiere_id_type_annee_universitaire_idx" ON "document"("matiere_id", "type", "annee_universitaire" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "utilisateur_email_key" ON "utilisateur"("email");

-- CreateIndex
CREATE UNIQUE INDEX "session_refresh_jeton_hache_key" ON "session_refresh"("jeton_hache");

-- CreateIndex
CREATE INDEX "consultation_document_id_date_idx" ON "consultation"("document_id", "date");

-- AddForeignKey
ALTER TABLE "specialite" ADD CONSTRAINT "specialite_faculte_id_fkey" FOREIGN KEY ("faculte_id") REFERENCES "faculte"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matiere" ADD CONSTRAINT "matiere_specialite_id_fkey" FOREIGN KEY ("specialite_id") REFERENCES "specialite"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document" ADD CONSTRAINT "document_matiere_id_fkey" FOREIGN KEY ("matiere_id") REFERENCES "matiere"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document" ADD CONSTRAINT "document_correction_de_id_fkey" FOREIGN KEY ("correction_de_id") REFERENCES "document"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document" ADD CONSTRAINT "document_cree_par_fkey" FOREIGN KEY ("cree_par") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_refresh" ADD CONSTRAINT "session_refresh_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultation" ADD CONSTRAINT "consultation_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultation" ADD CONSTRAINT "consultation_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "document"("id") ON DELETE CASCADE ON UPDATE CASCADE;
