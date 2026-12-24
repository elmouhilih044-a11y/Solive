import 'dotenv/config';
import { PrismaClient, Role } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is missing');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash('Test1234!', 10);



  await prisma.user.createMany({
    data: [
      {
        nom: 'Admin',
        email: 'admin@solive.test',
        passwordHash,
        role: Role.ADMIN,
      },
      {
        nom: 'Ahmed',
        email: 'conducteur@solive.test',
        passwordHash,
        role: Role.CONDUCTEUR,
      },
      {
        nom: 'Youssef',
        email: 'chef@solive.test',
        passwordHash,
        role: Role.CHEF_CHANTIER,
      },
    ],
    skipDuplicates: true,
  });

  const chef = await prisma.user.findUniqueOrThrow({
    where: { email: 'chef@solive.test' },
  });

  console.log('Utilisateurs : OK');


  const chantiers = [
    {
      nom: 'Construction école',
      description: 'Construction d’une école primaire',
      ville: 'Marrakech',
      statut: 'EN_COURS' as const,
      dateDebut: new Date('2026-12-01'),
      dateFinPrevue: new Date('2027-06-30'),
      chefChantierId: chef.id,
    },
    {
      nom: 'Construction hôpital',
      description: 'Construction d’un hôpital',
      ville: 'Casablanca',
      statut: 'PLANIFIE' as const,
      dateDebut: new Date('2027-01-01'),
      dateFinPrevue: new Date('2027-12-30'),
      chefChantierId: chef.id,
    },
    {
      nom: 'Construction immeuble',
      description: 'Construction résidentielle',
      ville: 'Rabat',
      statut: 'PLANIFIE' as const,
      dateDebut: new Date('2027-02-01'),
      dateFinPrevue: new Date('2027-11-30'),
    },
  ];

  for (const chantier of chantiers) {
    const existing = await prisma.chantier.findFirst({
      where: { nom: chantier.nom },
    });

    if (!existing) {
      await prisma.chantier.create({
        data: chantier,
      });
    }
  }

  const ecole = await prisma.chantier.findFirstOrThrow({
    where: { nom: 'Construction école' },
  });

  const hopital = await prisma.chantier.findFirstOrThrow({
    where: { nom: 'Construction hôpital' },
  });

  const immeuble = await prisma.chantier.findFirstOrThrow({
    where: { nom: 'Construction immeuble' },
  });

  console.log('Chantiers : OK');


  const lots = [
    {
      nom: 'Gros œuvre',
      budgetPrevu: 500000,
      avancement: 40,
      chantierId: ecole.id,
    },
    {
      nom: 'Électricité',
      budgetPrevu: 120000,
      avancement: 20,
      chantierId: ecole.id,
    },
    {
      nom: 'Plomberie',
      budgetPrevu: 80000,
      avancement: 0,
      chantierId: ecole.id,
    },
    {
      nom: 'Gros œuvre',
      budgetPrevu: 900000,
      avancement: 0,
      chantierId: hopital.id,
    },
    {
      nom: 'Électricité',
      budgetPrevu: 200000,
      avancement: 0,
      chantierId: hopital.id,
    },
    {
      nom: 'Fondations',
      budgetPrevu: 300000,
      avancement: 0,
      chantierId: immeuble.id,
    },
  ];

  for (const lot of lots) {
    const existing = await prisma.lotTechnique.findFirst({
      where: {
        nom: lot.nom,
        chantierId: lot.chantierId,
      },
    });

    if (!existing) {
      await prisma.lotTechnique.create({
        data: lot,
      });
    }
  }

  console.log('Lots techniques : OK');


  const rapports = [
    {
      date: new Date('2026-12-22'),
      meteo: 'Ensoleillé',
      effectif: 15,
      commentaire: 'Travaux de gros œuvre en cours.',
      avancement: 15,
      chantierId: ecole.id,
      auteurId: chef.id,
    },
    {
      date: new Date('2026-12-23'),
      meteo: 'Nuageux',
      effectif: 18,
      commentaire: 'Installation électrique commencée.',
      avancement: 20,
      chantierId: ecole.id,
      auteurId: chef.id,
    },
  ];

  for (const rapport of rapports) {
    const existing = await prisma.rapportJournalier.findFirst({
      where: {
        date: rapport.date,
        chantierId: rapport.chantierId,
        auteurId: rapport.auteurId,
      },
    });

    if (!existing) {
      await prisma.rapportJournalier.create({
        data: rapport,
      });
    }
  }

  console.log('Rapports journaliers : OK');



  const incidents = [
    {
      titre: 'Absence de casque',
      description: 'Un ouvrier ne porte pas son casque.',
      type: 'SECURITE' as const,
      gravite: 'CRITIQUE' as const,
      statut: 'OUVERTE' as const,
      chantierId: ecole.id,
      auteurId: chef.id,
    },
    {
      titre: 'Défaut de finition',
      description: 'Une partie du mur nécessite une correction.',
      type: 'QUALITE' as const,
      gravite: 'MOYENNE' as const,
      statut: 'EN_CORRECTION' as const,
      chantierId: ecole.id,
      auteurId: chef.id,
    },
  ];

  for (const incident of incidents) {
    const existing = await prisma.nonConformite.findFirst({
      where: {
        titre: incident.titre,
        chantierId: incident.chantierId,
      },
    });

    if (!existing) {
      await prisma.nonConformite.create({
        data: incident,
      });
    }
  }

  console.log('Non-conformités : OK');

  console.log('Seed terminé avec succès !');
}

main()
  .catch((error) => {
    console.error('Erreur du seed :', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });