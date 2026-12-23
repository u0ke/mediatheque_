const express = require("express");
const router = express.Router();
const prisma = require("../config/prisma");
const validate = require("../middlewares/validate");
const schemas = require("../schemas");

// GET / : récupérer tous les emprunts
router.get("/", async (req, res, next) => {
  try {
    const data = await prisma.emprunt.findMany({ include: { adherent: true, exemplaire: { include: { oeuvre: true } } } });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// GET /:id : récupérer un emprunt par son ID
router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.emprunt.findUnique({ where: { id }, include: { adherent: true, exemplaire: { include: { oeuvre: true } } } });
    if (!data) return res.status(404).json({ message: "Ressource introuvable" });

    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// POST / : créer un emprunt
router.post("/", validate(schemas.emprunt.create), async (req, res, next) => {
  try {
    const data = await prisma.emprunt.create({
      data: req.body, include: { adherent: true, exemplaire: { include: { oeuvre: true } } }
    });
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
});

// PATCH /:id : modifier un emprunt
router.patch("/:id", validate(schemas.emprunt.update), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.emprunt.update({
      where: { id },
      data: req.body, include: { adherent: true, exemplaire: { include: { oeuvre: true } } }
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// PUT /:id : remplacer les champs renseignes d'un emprunt
router.put("/:id", validate(schemas.emprunt.create), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.emprunt.update({
      where: { id },
      data: req.body,
      include: { adherent: true, exemplaire: { include: { oeuvre: true } } }
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// DELETE /:id : supprimer un emprunt
router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    await prisma.emprunt.delete({ where: { id } });
    res.status(200).json({ message: "Ressource supprimée avec succès" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
