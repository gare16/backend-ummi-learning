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
import { ResponseHandler } from "../lib/ResponseHandler";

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
    let audioPath = "";
    const convertedAudioPath = "";

    try {
      if (!req.file) {
        return ResponseHandler.sendBadRequest(
          res,
          "No audio file uploaded",
          "NO_FILE_UPLOADED",
        );
      }

      audioPath = req.file.path;
      const userId = parseInt(req.body.userId, 10);
      const evaluasiId = parseInt(req.body.evaluasiId, 10);

      // Validate required parameters
      if (!userId || !evaluasiId) {
        return ResponseHandler.sendBadRequest(
          res,
          "Missing userId or evaluasiId",
          "MISSING_PARAMETERS",
        );
      }

      // Check daily attempt limit
      const today = new Date();

      console.log(today);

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
        return ResponseHandler.sendTooManyRequests(
          res,
          `Daily attempt limit exceeded. You can only try ${DAILY_ATTEMPT_LIMIT} times per day for this evaluation.`,
          "DAILY_ATTEMPT_LIMIT_EXCEEDED",
        );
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
        try {
          // Get file stats for the audio recording
          const fileStats = await fs.promises.stat(audioPath);

          // Calculate duration from the audio file if not provided in request
          const audioDuration =
            await AudioController.getAudioDuration(audioPath);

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
          await DailyAttemptLimitModel.incrementAttempt(userId, evaluasiId);
        } catch (dbError) {
          console.error("Database error during audio evaluation:", dbError);
          // Clean up the uploaded file if there's a database error
          if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
          }
          if (convertedAudioPath && fs.existsSync(convertedAudioPath)) {
            fs.unlinkSync(convertedAudioPath);
          }
          return ResponseHandler.sendInternalServerError(
            res,
            "Database error occurred during evaluation",
            "DATABASE_ERROR",
          );
        }
      }

      // Clean up the uploaded file after all processing is complete
      if (fs.existsSync(req.file.path) && req.file.path !== audioPath) {
        fs.unlinkSync(req.file.path);
      }

      // Clean up the converted file if it was created
      if (convertedAudioPath && fs.existsSync(convertedAudioPath)) {
        fs.unlinkSync(convertedAudioPath);
      }

      return ResponseHandler.sendSuccess(
        res,
        result,
        "Audio evaluated successfully",
      );
    } catch (error) {
      // Clean up the uploaded file if there's an error
      if (
        audioPath &&
        fs.existsSync(audioPath) &&
        audioPath !== req.file?.path
      ) {
        fs.unlinkSync(audioPath);
      }

      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      if (convertedAudioPath && fs.existsSync(convertedAudioPath)) {
        fs.unlinkSync(convertedAudioPath);
      }

      console.error("Error evaluating audio:", error);
      return ResponseHandler.sendInternalServerError(
        res,
        "Something went wrong during evaluation",
        "INTERNAL_SERVER_ERROR",
      );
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
