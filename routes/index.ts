import { Router } from "express";
import audioRoutes from "./audioRoutes";
import userRoutes from "./userRoutes";

const router = Router();

// Mount API routes
router.use("/api", audioRoutes);
router.use("/api", userRoutes);

export default router;
