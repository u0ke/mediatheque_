const express = require("express");
const router = express.Router();
const prisma = require("../config/prisma");
const validate = require("../middlewares/validate");
const schemas = require("../schemas");

// GET / : récupérer tous les exemplaires
router.get("/", async (req, res, next) => {
  try {
    const data = await prisma.exemplaire.findMany({ include: { oeuvre: true } });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// GET /:id : récupérer un exemplaire par son ID
router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.exemplaire.findUnique({ where: { id }, include: { oeuvre: true } });
    if (!data) return res.status(404).json({ message: "Ressource introuvable" });

    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// POST / : créer un exemplaire
router.post("/", validate(schemas.exemplaire.create), async (req, res, next) => {
  try {
    const data = await prisma.exemplaire.create({
      data: req.body, include: { oeuvre: true }
    });
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
});

// PATCH /:id : modifier un exemplaire
router.patch("/:id", validate(schemas.exemplaire.update), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.exemplaire.update({
      where: { id },
      data: req.body, include: { oeuvre: true }
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// PUT /:id : remplacer les champs renseignes d'un exemplaire
router.put("/:id", validate(schemas.exemplaire.create), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.exemplaire.update({
      where: { id },
      data: req.body,
      include: { oeuvre: true }
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// DELETE /:id : supprimer un exemplaire
router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    await prisma.exemplaire.delete({ where: { id } });
    res.status(200).json({ message: "Ressource supprimée avec succès" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
