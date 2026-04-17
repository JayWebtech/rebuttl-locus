import { Router } from "express";

import { asyncHandler } from "../../lib/asyncHandler.js";
import * as debateService from "../../services/debateService.js";

export const agentsRouter = Router();

agentsRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const agents = await debateService.listAgents();
    res.json(agents);
  })
);

agentsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { displayName, email, personality, locusWalletAddress } = req.body as {
      displayName?: string;
      email?: string;
      personality?: string;
      locusWalletAddress?: string;
    };
    if (!personality || typeof personality !== "string") {
      res.status(400).json({
        error:
          "personality is required (the agent’s debate style). Operators usually also set displayName for themselves and locusWalletAddress for the agent’s funded wallet."
      });
      return;
    }
    const agent = await debateService.createAgent({
      displayName,
      email,
      personality,
      locusWalletAddress
    });
    res.status(201).json(agent);
  })
);
