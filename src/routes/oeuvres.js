const express = require("express");
const router = express.Router();
const prisma = require("../config/prisma");
const validate = require("../middlewares/validate");
const schemas = require("../schemas");

// GET / : liste avec recherche, tri et pagination
router.get("/", async (req, res, next) => {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 100);
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const sortBy = ["id", "titre", "auteur", "annee"].includes(req.query.sortBy)
      ? req.query.sortBy
      : "id";
    const order = req.query.order === "desc" ? "desc" : "asc";
    const where = search ? {
      OR: [
        { titre: { contains: search, mode: "insensitive" } },
        { auteur: { contains: search, mode: "insensitive" } }
      ]
    } : {};

    const [oeuvres, total] = await Promise.all([
      prisma.oeuvre.findMany({
        where,
        include: { exemplaires: true, reservations: true, categories: { include: { categorie: true } } },
        orderBy: { [sortBy]: order },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.oeuvre.count({ where })
    ]);

    res.status(200).json({
      data: oeuvres,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
});

// GET /:id : récupérer un oeuvre par son ID
router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.oeuvre.findUnique({ where: { id }, include: { exemplaires: true, reservations: true, categories: { include: { categorie: true } } } });
    if (!data) return res.status(404).json({ message: "Ressource introuvable" });

    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// POST / : créer un oeuvre
router.post("/", validate(schemas.oeuvre.create), async (req, res, next) => {
  try {
    const { categorieIds, ...champsOeuvre } = req.body;
    const data = await prisma.oeuvre.create({
      data: {
        ...champsOeuvre,
        ...(categorieIds !== undefined ? {
          categories: {
            create: categorieIds.map((idCategorie) => ({
              categorie: { connect: { id: idCategorie } }
            }))
          }
        } : {})
      },
      include: { exemplaires: true, reservations: true, categories: { include: { categorie: true } } }
    });
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
});

// PATCH /:id : modifier un oeuvre
router.patch("/:id", validate(schemas.oeuvre.update), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const { categorieIds, ...champsOeuvre } = req.body;
    const data = await prisma.oeuvre.update({
      where: { id },
      data: {
        ...champsOeuvre,
        ...(categorieIds !== undefined ? {
          categories: {
            deleteMany: {},
            create: categorieIds.map((idCategorie) => ({
              categorie: { connect: { id: idCategorie } }
            }))
          }
        } : {})
      },
      include: { exemplaires: true, reservations: true, categories: { include: { categorie: true } } }
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// PUT /:id : remplacer les champs renseignes d'une oeuvre
router.put("/:id", validate(schemas.oeuvre.create), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const { categorieIds, ...champsOeuvre } = req.body;
    const data = await prisma.oeuvre.update({
      where: { id },
      data: {
        ...champsOeuvre,
        ...(categorieIds !== undefined ? {
          categories: {
            deleteMany: {},
            create: categorieIds.map((idCategorie) => ({
              categorie: { connect: { id: idCategorie } }
            }))
          }
        } : {})
      },
      include: { exemplaires: true, reservations: true, categories: { include: { categorie: true } } }
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// DELETE /:id : supprimer un oeuvre
router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    await prisma.oeuvre.delete({ where: { id } });
    res.status(200).json({ message: "Ressource supprimée avec succès" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
