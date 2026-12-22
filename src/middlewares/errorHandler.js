function errorHandler(err, req, res, next) {
  console.error(err);

  // Erreurs connues de Prisma
  if (err.code === "P2002") {
    return res.status(400).json({
      error: "Conflit",
      message: "Cette valeur existe déjà (par exemple email, code ou nom unique)."
    });
  }

  if (err.code === "P2003") {
    return res.status(409).json({
      error: "Relation impossible",
      message: "Une ressource liée est introuvable ou cette ressource est encore utilisée."
    });
  }

  if (err.code === "P2025") {
    return res.status(404).json({
      error: "Ressource introuvable",
      message: "La ressource demandée n'existe pas."
    });
  }

  res.status(500).json({
    error: "Erreur interne du serveur",
    message: "Une erreur inattendue est survenue."
  });
}

module.exports = errorHandler;
