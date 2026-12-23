const express = require("express");
const router = express.Router();
const prisma = require("../config/prisma");
const validate = require("../middlewares/validate");
const schemas = require("../schemas");

// GET / : récupérer tous les reservations
router.get("/", async (req, res, next) => {
  try {
    const data = await prisma.reservation.findMany({ include: { adherent: true, oeuvre: true } });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// GET /:id : récupérer un reservation par son ID
router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.reservation.findUnique({ where: { id }, include: { adherent: true, oeuvre: true } });
    if (!data) return res.status(404).json({ message: "Ressource introuvable" });

    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// POST / : créer un reservation
router.post("/", validate(schemas.reservation.create), async (req, res, next) => {
  try {
    const data = await prisma.reservation.create({
      data: req.body, include: { adherent: true, oeuvre: true }
    });
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
});

// PATCH /:id : modifier un reservation
router.patch("/:id", validate(schemas.reservation.update), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.reservation.update({
      where: { id },
      data: req.body, include: { adherent: true, oeuvre: true }
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// PUT /:id : remplacer les champs renseignes d'une reservation
router.put("/:id", validate(schemas.reservation.create), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    const data = await prisma.reservation.update({
      where: { id },
      data: req.body,
      include: { adherent: true, oeuvre: true }
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
});

// DELETE /:id : supprimer un reservation
router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID invalide" });
    }

    await prisma.reservation.delete({ where: { id } });
    res.status(200).json({ message: "Ressource supprimée avec succès" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
