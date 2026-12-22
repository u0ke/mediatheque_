const express = require("express");
const prisma = require("../config/prisma");
const schemas = require("../schemas");
const createCrudRouter = require("../utils/createCrudRouter");

const router = express.Router();

router.use("/adherents", createCrudRouter({
    prisma, model: "adherent", schema: schemas.adherent,
    include: { emprunts: true, reservations: true }
}));

router.use("/oeuvres", createCrudRouter({
    prisma, model: "oeuvre", schema: schemas.oeuvre,
    include: {
        exemplaires: true,
        reservations: true,
        categories: { include: { categorie: true } }
    },
    searchable: ["titre", "auteur"]
}));

router.use("/exemplaires", createCrudRouter({
    prisma, model: "exemplaire", schema: schemas.exemplaire,
    include: { oeuvre: true, emprunts: true }
}));

router.use("/emprunts", createCrudRouter({
  prisma, model: "emprunt", schema: schemas.emprunt,
  include: { adherent: true, exemplaire: { include: { oeuvre: true } } }
}));

router.use("/reservations", createCrudRouter({
  prisma, model: "reservation", schema: schemas.reservation,
  include: { adherent: true, oeuvre: true }
}));

router.use("/categories", createCrudRouter({
  prisma, model: "categorie", schema: schemas.categorie,
  include: { oeuvres: { include: { oeuvre: true } } }
}));

module.exports = router;