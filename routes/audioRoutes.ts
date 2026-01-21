import { Router } from "express";
import { AudioController } from "../controllers/AudioController";

const router = Router();

// Route for audio evaluation
router.post(
  "/evaluate",
  AudioController.upload.single("audio"),
  AudioController.evaluateAudio,
);

export default router;
