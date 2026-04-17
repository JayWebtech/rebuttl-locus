import { Router } from "express";

import { agentsRouter } from "./agents.js";
import { debatesRouter } from "./debates.js";
import { locusRouter } from "./locus.js";
import { paymentsRouter } from "./payments.js";
import { systemRouter } from "./system.js";

export const apiRouter = Router();

apiRouter.use("/agents", agentsRouter);
apiRouter.use("/debates", debatesRouter);
apiRouter.use("/locus", locusRouter);
apiRouter.use("/payments", paymentsRouter);
apiRouter.use("/system", systemRouter);
