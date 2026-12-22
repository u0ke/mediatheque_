const express = require("express");
const validate = require("../middlewares/validate");

function createCrudRouter({ prisma, model, schema, include = undefined, searchable = [] }) {
    const router = express.Router();
    const delegate = prisma[model];