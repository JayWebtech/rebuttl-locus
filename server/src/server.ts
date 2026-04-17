import cors from "cors";
import express from "express";

import { HttpError } from "./lib/httpError.js";
import { apiRouter } from "./routes/api/index.js";
import { healthRouter } from "./routes/health.js";

export function createServer() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.status(200).json({ ok: true, service: "rebuttl-server" });
  });

  app.use(healthRouter);
  app.use("/api", apiRouter);

  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      if (err instanceof HttpError) {
        res.status(err.status).json({ error: err.message });
        return;
      }
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  );

  return app;
}

