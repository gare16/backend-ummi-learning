import type { Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { exec } from "child_process";
import { promisify } from "util";
import ffprobe from "ffprobe-static";
import { AudioService } from "../services/AudioService";
import { AudioRecordingModel } from "../models/AudioRecording";
import { EvaluationResultModel } from "../models/EvaluationResult";
import { DailyAttemptLimitModel } from "../models/DailyAttemptLimit";

const execPromise = promisify(exec);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname),
    );
  },
});

const upload = multer({ storage });

export class AudioController {
  static upload = upload;

  static async evaluateAudio(req: Request, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No audio file uploaded" });
      }

      const audioPath = req.file.path;
      const userId = parseInt(req.body.userId, 10);
      const evaluasiId = parseInt(req.body.evaluasiId, 10);
      const duration = req.body.duration;

      // Validate required parameters
      if (!userId || !evaluasiId) {
        return res.status(400).json({ error: "Missing userId or evaluasiId" });
      }

      // Check daily attempt limit
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Set to start of day for comparison

      const dailyLimitRecord =
        await DailyAttemptLimitModel.findByUserIdAndEvaluationIdAndDate(
          userId,
          evaluasiId,
          today,
        );

      // Assuming a default limit of 3 attempts per day per evaluation
      // This could be configurable in the future
      const DAILY_ATTEMPT_LIMIT = 3;

      if (
        dailyLimitRecord &&
        dailyLimitRecord.attempt_count >= DAILY_ATTEMPT_LIMIT
      ) {
        return res.status(429).json({
          success: false,
          code: "DAILY_ATTEMPT_LIMIT_EXCEEDED",
          message: `Daily attempt limit exceeded. You can only try ${DAILY_ATTEMPT_LIMIT} times per day for this evaluation.`,
        });
      }

      // Determine the attempt number based on previous recordings for today
      const todaysRecordingsCount =
        await AudioRecordingModel.countByUserIdAndEvaluationIdAndDate(
          userId,
          evaluasiId,
          today,
        );
      const attemptNumber = todaysRecordingsCount + 1;

      // Process the audio file and get evaluation results
      const result = await AudioService.transcribeAndEvaluate(
        audioPath,
        evaluasiId,
      );

      if (result.success) {
        // Get file stats for the audio recording
        const fileStats = await fs.promises.stat(audioPath);

        // Calculate duration from the audio file if not provided in request
        let audioDuration = Number(duration);
        if (!audioDuration || isNaN(audioDuration)) {
          audioDuration = await this.getAudioDuration(audioPath);
        }

        const payloadAudioRecording = {
          user_id: userId,
          evaluasi_id: evaluasiId,
          file_name: req.file.filename,
          file_path: audioPath,
          file_size: fileStats.size,
          duration: audioDuration,
          mime_type: req.file.mimetype,
          score: result.score,
          is_passed: (result.score ? result.score : 0) >= 70,
          attempt_number: attemptNumber,
          feedback: result.feedback,
          recorded_at: new Date(),
        };

        console.log({ payloadAudioRecording });

        // Store audio recording in the database
        await AudioRecordingModel.create(payloadAudioRecording);

        // Store evaluation result in the database
        await EvaluationResultModel.create({
          user_id: userId,
          evaluasi_id: evaluasiId,
          score: result.score ? result.score : 0,
          feedback: result.feedback,
          audio_path: audioPath,
        });

        // Increment the daily attempt count
        await DailyAttemptLimitModel.incrementAttempt(
          userId,
          evaluasiId,
          new Date(),
        );
      }

      // Clean up the uploaded file after all processing is complete
      if (fs.existsSync(audioPath)) {
        fs.unlinkSync(audioPath);
      }

      res.json(result);
    } catch (error) {
      // Clean up the uploaded file if there's an error
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      console.error("Error evaluating audio:", error);
      res.status(500).json({ error: "Something went wrong during evaluation" });
    }
  }

  private static async getAudioDuration(filePath: string): Promise<number> {
    try {
      // Using ffprobe-static to get audio duration
      const command = `"${ffprobe.path}" -v quiet -show_entries format=duration -of csv=p=0 "${filePath}"`;
      const { stdout } = await execPromise(command);

      // Parse the duration and round to integer seconds
      const duration = parseFloat(stdout.trim());
      return Math.round(duration);
    } catch (error) {
      console.error(`Error getting audio duration for ${filePath}:`, error);
      // Return 0 if we can't determine the duration
      return 0;
    }
  }
}
