import { Router } from "express";

import { prisma } from "../../db/prisma.js";
import { asyncHandler } from "../../lib/asyncHandler.js";

export const paymentsRouter = Router();

paymentsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const debateId = typeof req.query.debateId === "string" ? req.query.debateId : undefined;
    const rows = await prisma.paymentAudit.findMany({
      where: debateId ? { debateId } : undefined,
      orderBy: { createdAt: "desc" },
      take: 500
    });
    res.json(rows);
  })
);
