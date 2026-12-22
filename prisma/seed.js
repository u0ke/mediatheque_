
const prisma = require("../src/config/prisma");

async function main() {
    console.log("Starting database seeding...");

    // 1. CATEGORIES
    const categoryNames = [
        "Roman",
        "Science",
        "Histoire",
        "Informatique",
        "Jeunesse",
        "Philosophie"
    ];

    const categories = {};

    for (const nom of categoryNames) {
        categories[nom] = await prisma.categorie.upsert({
            where: { nom },
            update: {},
            create: { nom }
        });
    }

    // 2. ADHERENTS (library members)
    const members = [
        {
            nom: "Bari",
            prenom: "Hamza",
            email: "hamza@example.com",
            telephone: "0600000001"
        },
        {
            nom: "Alaoui",
            prenom: "Sara",
            email: "sara@example.com",
            telephone: "0600000002"
        },
        {
            nom: "Amrani",
            prenom: "Ahmed",
            email: "ahmed@example.com",
            telephone: "0600000003"
        },
        {
            nom: "Idrissi",
            prenom: "Youssef",
            email: "youssef@example.com",
            telephone: "0600000004"
        }
    ];

    const adherents = {};

    for (const member of members) {
        adherents[member.email] = await prisma.adherent.upsert({
            where: { email: member.email },
            update: {
                nom: member.nom,
                prenom: member.prenom,
                telephone: member.telephone
            },
            create: member
        });
    }

    // 3. OEUVRES (books / works)
    const works = [
        {
            titre: "Le Petit Prince",
            auteur: "Antoine de Saint-Exupery",
            description: "A classic French novella.",
            annee: 1943,
            categories: ["Roman", "Jeunesse"]
        },
        {
            titre: "1984",
            auteur: "George Orwell",
            description: "A dystopian novel.",
            annee: 1949,
            categories: ["Roman", "Philosophie"]
        },
        {
            titre: "Clean Code",
            auteur: "Robert C. Martin",
            description: "A book about writing maintainable code.",
            annee: 2008,
            categories: ["Informatique"]
        },
        {
            titre: "Une breve histoire du temps",
            auteur: "Stephen Hawking",
            description: "An introduction to cosmology.",
            annee: 1988,
            categories: ["Science"]
        },
        {
            titre: "Sapiens",
            auteur: "Yuval Noah Harari",
            description: "A history of humankind.",
            annee: 2011,
            categories: ["Histoire", "Science"]
        },
        {
            titre: "L'Etranger",
            auteur: "Albert Camus",
            description: "A philosophical novel.",
            annee: 1942,
            categories: ["Roman", "Philosophie"]
        }
    ];

    const oeuvres = {};

    for (const work of works) {
        const existing = await prisma.oeuvre.findFirst({
            where: {
                titre: work.titre,
                auteur: work.auteur
            }
        });

        const data = {
            titre: work.titre,
            auteur: work.auteur,
            description: work.description,
            annee: work.annee
        };

        if (existing) {
            oeuvres[work.titre] = await prisma.oeuvre.update({
                where: { id: existing.id },
                data
            });
        } else {
            oeuvres[work.titre] = await prisma.oeuvre.create({
                data: {
                    ...data,
                    categories: {
                        create: work.categories.map((nom) => ({
                            categorie: {
                                connect: { id: categories[nom].id }
                            }
                        }))
                    }
                }
            });
        }
    }

    // 4. EXEMPLAIRES (physical copies)
    const copies = [
        { code: "EX-001", oeuvre: "Le Petit Prince" },
        { code: "EX-002", oeuvre: "Le Petit Prince" },
        { code: "EX-003", oeuvre: "1984" },
        { code: "EX-004", oeuvre: "1984" },
        { code: "EX-005", oeuvre: "Clean Code" },
        { code: "EX-006", oeuvre: "Une breve histoire du temps" },
        { code: "EX-007", oeuvre: "Sapiens" },
        { code: "EX-008", oeuvre: "L'Etranger" }
    ];

    const exemplaires = {};

    for (const copy of copies) {
        exemplaires[copy.code] = await prisma.exemplaire.upsert({
            where: { code: copy.code },
            update: {
                oeuvreId: oeuvres[copy.oeuvre].id
            },
            create: {
                code: copy.code,
                oeuvreId: oeuvres[copy.oeuvre].id,
                disponible: true
            }
        });
    }

    // 5. EMPRUNT (one active borrowing)
    const activeLoan = await prisma.emprunt.findFirst({
        where: {
            adherentId: adherents["hamza@example.com"].id,
            exemplaireId: exemplaires["EX-001"].id,
            rendu: false
        }
    });

    if (!activeLoan) {
        await prisma.emprunt.create({
            data: {
                adherentId: adherents["hamza@example.com"].id,
                exemplaireId: exemplaires["EX-001"].id,
                rendu: false
            }
        });
    }

    await prisma.exemplaire.update({
        where: { code: "EX-001" },
        data: { disponible: false }
    });

    // 6. RESERVATION
    const existingReservation = await prisma.reservation.findFirst({
        where: {
            adherentId: adherents["sara@example.com"].id,
            oeuvreId: oeuvres["Clean Code"].id
        }
    });

    if (!existingReservation) {
        await prisma.reservation.create({
            data: {
                adherentId: adherents["sara@example.com"].id,
                oeuvreId: oeuvres["Clean Code"].id,
                statut: "EN_ATTENTE"
            }
        });
    }

    console.log("Database seeded successfully!");
}

main()
    .catch((error) => {
        console.error("Seeding failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
