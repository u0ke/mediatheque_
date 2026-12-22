require("dotenv").config();

const express = require("express");
const prisma = require("./config/prisma");
const apiRoutes = require("./routes");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");

const app = express();
const PORT = process.env.PORT;