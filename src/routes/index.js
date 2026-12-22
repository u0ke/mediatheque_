const express = require("express");
const prisma = require("../config/prisma");
const schemas = require("../schemas");
const createCrudRouter = require("../utils/createCrudRouter");

const router = express.Router();