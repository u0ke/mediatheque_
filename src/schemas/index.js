const { z } = require("zod");

const id = z.number().int().positive();
const optionalText = z.string().trim().optional().nullable();

function makeSchemas(shape) {
  const create = z.object(shape);
  const update = create.partial().refine((data) => Object.keys(data).length > 0, {
    message: "Envoyez au moins un champ à modifier."
  });
  return { create, update };
}

const schemas = {
  adherent: makeSchemas({
    nom: z.string().trim().min(2),
    prenom: z.string().trim().min(2),
    email: z.string().trim().email(),
    telephone: optionalText
  }),
  oeuvre: makeSchemas({
    titre: z.string().trim().min(1),
    auteur: z.string().trim().min(1),
    description: optionalText,
    annee: z.number().int().min(0).max(2100).optional().nullable(),
    categorieIds: z.array(id).optional()
  }),
  exemplaire: makeSchemas({
    code: z.string().trim().min(1),
    disponible: z.boolean().optional(),
    oeuvreId: id
  }),
  emprunt: makeSchemas({
    dateEmprunt: z.coerce.date().optional(),
    dateRetour: z.coerce.date().optional().nullable(),
    rendu: z.boolean().optional(),
    adherentId: id,
    exemplaireId: id
  }),
  reservation: makeSchemas({
    statut: z.enum(["EN_ATTENTE", "CONFIRMEE", "ANNULEE"]).optional(),
    adherentId: id,
    oeuvreId: id
  }),
  categorie: makeSchemas({
    nom: z.string().trim().min(2)
  })
};

module.exports = schemas;
