const express = require("express");
const router = express.Router();
const prisma = require("../config/prisma");
const validate = require("../middlewares/validate");
const schemas = require("../schemas");

// GET / : récupérer tous les categories
router.get("/", async (req, res, next) => {
  try {
    const data = await prisma.categorie.findMany({ include: { oeuvres: { include: { oeuvre: true } } } });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// GET /:id : récupérer un categorie par son ID
router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.categorie.findUnique({ where: { id }, include: { oeuvres: { include: { oeuvre: true } } } });
    if (!data) return res.status(404).json({ message: "Ressource introuvable" });

    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// POST / : créer un categorie
router.post("/", validate(schemas.categorie.create), async (req, res, next) => {
  try {
    const data = await prisma.categorie.create({
      data: req.body, include: { oeuvres: { include: { oeuvre: true } } }
    });
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
});

// PATCH /:id : modifier un categorie
router.patch("/:id", validate(schemas.categorie.update), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.categorie.update({
      where: { id },
      data: req.body, include: { oeuvres: { include: { oeuvre: true } } }
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// PUT /:id : remplacer les champs renseignes d'une categorie
router.put("/:id", validate(schemas.categorie.create), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.categorie.update({
      where: { id },
      data: req.body,
      include: { oeuvres: { include: { oeuvre: true } } }
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// DELETE /:id : supprimer un categorie
router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    await prisma.categorie.delete({ where: { id } });
    res.status(200).json({ message: "Ressource supprimée avec succès" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
