import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

import siteRoutes from "./routes/site.routes.js";

import secteurRoutes from "./routes/secteur.routes.js";

import interventionRoutes from "./routes/intervention.routes.js";

import technicienRoutes from "./routes/technicien.routes.js";

import noteRoutes from "./routes/note.routes.js";

import statistiqueRoutes from "./routes/statistique.routes.js";

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL,
}));

app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => {
  res.json({
    message: "API GeoAssist opérationnelle",
  });
});

app.use("/api/auth", authRoutes);

app.use("/api/sites", siteRoutes);

app.use("/api/secteurs", secteurRoutes);

app.use("/api/interventions", noteRoutes);
app.use("/api/interventions", interventionRoutes);

app.use("/api/techniciens", technicienRoutes);

app.use("/api/statistiques", statistiqueRoutes);

app.use((req, res) => {
  res.status(404).json({
    message: "Route introuvable",
  });
});

app.use(errorHandler);

export default app;