function notFound(req, res) {
  res.status(404).json({
    error: "Route introuvable",
    message: `Aucune route ne correspond à ${req.method} ${req.originalUrl}`
  });
}

module.exports = notFound;
