const { z } = require("zod");

const id = z.number().int().positive();
const optionalText = z.string().trim().optional().nullable();

function makeSchemas(shape) {
  const create = z.object(shape);
  const update = create.partial().refine((data) => Object.keys(data).length > 0, {
    message: "Envoyez au moins un champ à modifier."
  });
  return { create, update };
}