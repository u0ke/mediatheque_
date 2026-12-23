const express = require("express");
const router = express.Router();
const prisma = require("../config/prisma");
const validate = require("../middlewares/validate");
const schemas = require("../schemas");

// GET / : récupérer tous les adherents
router.get("/", async (req, res, next) => {
  try {
    const data = await prisma.adherent.findMany({  });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// GET /:id : récupérer un adherent par son ID
router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.adherent.findUnique({ where: { id } });
    if (!data) return res.status(404).json({ message: "Ressource introuvable" });

    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// POST / : créer un adherent
router.post("/", validate(schemas.adherent.create), async (req, res, next) => {
  try {
    const data = await prisma.adherent.create({
      data: req.body
    });
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
});

// PATCH /:id : modifier un adherent
router.patch("/:id", validate(schemas.adherent.update), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.adherent.update({
      where: { id },
      data: req.body
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// PUT /:id : remplacer les champs renseignes d'un adherent
router.put("/:id", validate(schemas.adherent.create), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.adherent.update({
      where: { id },
      data: req.body
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// DELETE /:id : supprimer un adherent
router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    await prisma.adherent.delete({ where: { id } });
    res.status(200).json({ message: "Ressource supprimée avec succès" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
