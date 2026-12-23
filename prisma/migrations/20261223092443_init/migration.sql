-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'CONDUCTEUR', 'CHEF_CHANTIER');

-- CreateEnum
CREATE TYPE "StatutChantier" AS ENUM ('PLANIFIE', 'EN_COURS', 'SUSPENDU', 'TERMINE');

-- CreateEnum
CREATE TYPE "TypeIncident" AS ENUM ('SECURITE', 'QUALITE');

-- CreateEnum
CREATE TYPE "GraviteIncident" AS ENUM ('FAIBLE', 'MOYENNE', 'CRITIQUE');

-- CreateEnum
CREATE TYPE "StatutNonConformite" AS ENUM ('OUVERTE', 'EN_CORRECTION', 'CLOTUREE');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "nom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Chantier" (
    "id" UUID NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "ville" TEXT NOT NULL,
    "statut" "StatutChantier" NOT NULL DEFAULT 'PLANIFIE',
    "dateDebut" TIMESTAMP(3) NOT NULL,
    "dateFinPrevue" TIMESTAMP(3) NOT NULL,
    "chefChantierId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Chantier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LotTechnique" (
    "id" UUID NOT NULL,
    "nom" TEXT NOT NULL,
    "budgetPrevu" DECIMAL(12,2) NOT NULL,
    "avancement" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "chantierId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LotTechnique_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RapportJournalier" (
    "id" UUID NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "meteo" TEXT NOT NULL,
    "effectif" INTEGER NOT NULL,
    "commentaire" TEXT NOT NULL,
    "avancement" DOUBLE PRECISION NOT NULL,
    "chantierId" UUID NOT NULL,
    "auteurId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RapportJournalier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NonConformite" (
    "id" UUID NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "type" "TypeIncident" NOT NULL,
    "gravite" "GraviteIncident" NOT NULL,
    "statut" "StatutNonConformite" NOT NULL DEFAULT 'OUVERTE',
    "commentaireCloture" TEXT,
    "dateCloture" TIMESTAMP(3),
    "chantierId" UUID NOT NULL,
    "auteurId" UUID NOT NULL,
    "clotureParId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NonConformite_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- AddForeignKey
ALTER TABLE "Chantier" ADD CONSTRAINT "Chantier_chefChantierId_fkey" FOREIGN KEY ("chefChantierId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LotTechnique" ADD CONSTRAINT "LotTechnique_chantierId_fkey" FOREIGN KEY ("chantierId") REFERENCES "Chantier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RapportJournalier" ADD CONSTRAINT "RapportJournalier_chantierId_fkey" FOREIGN KEY ("chantierId") REFERENCES "Chantier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RapportJournalier" ADD CONSTRAINT "RapportJournalier_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NonConformite" ADD CONSTRAINT "NonConformite_chantierId_fkey" FOREIGN KEY ("chantierId") REFERENCES "Chantier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NonConformite" ADD CONSTRAINT "NonConformite_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NonConformite" ADD CONSTRAINT "NonConformite_clotureParId_fkey" FOREIGN KEY ("clotureParId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
