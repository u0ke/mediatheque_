const express = require("express");
const router = express.Router();

// Chaque fichier contient les routes CRUD d'une seule ressource.
router.use("/adherents", require("./adherents"));
router.use("/oeuvres", require("./oeuvres"));
router.use("/exemplaires", require("./exemplaires"));
router.use("/emprunts", require("./emprunts"));
router.use("/reservations", require("./reservations"));
router.use("/categories", require("./categories"));

module.exports = router;
