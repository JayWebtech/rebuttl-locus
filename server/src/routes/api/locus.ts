import { Router } from "express";

import { asyncHandler } from "../../lib/asyncHandler.js";
import { HttpError } from "../../lib/httpError.js";
import { fetchLocusPayBalance } from "../../integrations/locus.js";

export const locusRouter = Router();

locusRouter.get(
  "/balance",
  asyncHandler(async (_req, res) => {
    const key = process.env.LOCUS_API_KEY?.trim();
    if (!key) {
      throw new HttpError(
        400,
        "LOCUS_API_KEY is not set (see https://docs.paywithlocus.com/quickstart)"
      );
    }
    const { status, json, rawText } = await fetchLocusPayBalance(key);
    res.status(status).json({ status, data: json, rawText });
  })
);
