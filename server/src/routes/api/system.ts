import { Router } from "express";

import { asyncHandler } from "../../lib/asyncHandler.js";
import * as debateService from "../../services/debateService.js";

export const systemRouter = Router();

systemRouter.post(
  "/tick-overdue-debates",
  asyncHandler(async (_req, res) => {
    const result = await debateService.tickOverdueDebates();
    res.json(result);
  })
);
