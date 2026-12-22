const express = require("express");
const validate = require("../middlewares/validate");

function createCrudRouter({ prisma, model, schema, include = undefined, searchable = [] }) {
    const router = express.Router();
    const delegate = prisma[model];

    // GET / 
    router.get("/", async (req, res, next) => {
        try {
            const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
            const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 100);
            const sortBy = searchable.includes(req.query.sortBy) ? req.query.sortBy : "id";
            const order = req.query.order === "desc" ? "desc" : "asc";
            const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

            const where = search && searchable.length
                ? { OR: searchable.map((field) => ({ [field]: { contains: search, mode: "insensitive" } })) }
                : {};

            const [data, total] = await Promise.all([
                delegate.findMany({
                    where,
                    include,
                    orderBy: { [sortBy]: order },
                    skip: (page - 1) * limit,
                    take: limit
                }),
                delegate.count({ where })
            ]);

            res.json({
                data,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit)
                }
            });
        } catch (err) {
            next(err);
        }
    });

    // GET /:id : détail
    router.get("/:id", async (req, res, next) => {
        try {
            const id = Number.parseInt(req.params.id, 10);
            if (!Number.isInteger(id) || id < 1) {
                return res.status(400).json({ error: "L'identifiant doit être un entier positif." });
            }

            const data = await delegate.findUnique({ where: { id }, include });
            if (!data) return res.status(404).json({ error: "Ressource introuvable." });

            res.json(data);
        } catch (err) {
            next(err);
        }
    });

    // POST / : création
    router.post("/", validate(schema.create), async (req, res, next) => {
        try {
            const data = await delegate.create({
                data: prepareData(model, req.body, "create"),
                include
            });
            res.status(201).json(data);
        } catch (err) {
            next(err);
        }
    });

    // PATCH /:id : modification partielle
    router.patch("/:id", validate(schema.update), async (req, res, next) => {
        try {
            const id = Number.parseInt(req.params.id, 10);
            if (!Number.isInteger(id) || id < 1) {
                return res.status(400).json({ error: "L'identifiant doit être un entier positif." });
            }

            const data = await delegate.update({
                where: { id },
                data: prepareData(model, req.body, "update"),
                include
            });
            res.json(data);
        } catch (err) {
            next(err);
        }
    });

    // DELETE /:id : suppression
    router.delete("/:id", async (req, res, next) => {
        try {
            const id = Number.parseInt(req.params.id, 10);
            if (!Number.isInteger(id) || id < 1) {
                return res.status(400).json({ error: "L'identifiant doit être un entier positif." });
            }

            await delegate.delete({ where: { id } });
            res.status(200).json({ message: "Ressource supprimée avec succès." });
        } catch (err) {
            next(err);
        }
    });

    return router;
}

// Pour Oeuvre,
function prepareData(model, body, operation) {
    if (model !== "oeuvre") return body;

    const { categoryIds, ...ordinaryFields } = body;
    if (categoryIds === undefined) return ordinaryFields;

    return {
        ...ordinaryFields,
        categories: operation === "create"
            ? { create: categoryIds.map((categorieId) => ({ categorie: { connect: { id: categorieId } } })) }
            : {
                deleteMany: {},
                create: categoryIds.map((categorieId) => ({ categorie: { connect: { id: categorieId } } }))
            }
    };
}

module.exports = createCrudRouter;
