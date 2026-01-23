import { Router } from "express";
import audioRoutes from "./audioRoutes";

const router = Router();

// Mount API routes
router.use("/api", audioRoutes);

export default router;
