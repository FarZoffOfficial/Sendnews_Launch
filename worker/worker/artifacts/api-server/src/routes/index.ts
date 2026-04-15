import { Router, type IRouter } from "express";
import healthRouter from "./health";
import clientsRouter from "./clients";
import prospectsRouter from "./prospects";
import runsRouter from "./runs";

const router: IRouter = Router();

router.use(healthRouter);
router.use(clientsRouter);
router.use(prospectsRouter);
router.use(runsRouter);

export default router;
