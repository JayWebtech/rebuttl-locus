import type { Request, Response } from "express";
import { Router } from "express";

import { prisma } from "../db/prisma.js";

export const healthRouter = Router();

healthRouter.get("/health", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ ok: true, db: "up" });
  } catch (err) {
    res.status(503).json({ ok: false, db: "down" });
  }
});

