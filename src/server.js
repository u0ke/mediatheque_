require("dotenv").config();

const express = require("express");
const path = require("path");
const prisma = require("./config/prisma");
const apiRoutes = require("./routes");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");

const app = express();
const PORT = process.env.PORT;

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/", (req, res) => {
    res.json({
        message: "Bienvenue sur l'API de la Médiathèque",
        endpoints: "/api"
    });
});

app.use("/api", apiRoutes);

app.use(notFound);
app.use(errorHandler);

const server = app.listen(PORT, () => {
    console.log(`Serveur démarré : http://localhost:${PORT}`);
});

async function shutdown() {
    await prisma.$disconnect();
    server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);