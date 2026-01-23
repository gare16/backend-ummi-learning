import { openAsBlob } from "node:fs";
import path from "path";
import { BatchClient } from "@speechmatics/batch-client";
import { EvaluationItemModel } from "../models/EvaluationItem";
import { getFeedbackByScore } from "../constants/FeedbackConstants";

interface TranscriptionAlternative {
  confidence: number;
  content: string;
}

interface TranscriptionResult {
  start_time: number;
  end_time: number;
  alternatives: TranscriptionAlternative[];
}

// Get timeout from environment variable or default to 300 seconds (5 minutes)
const TRANSCRIPTION_TIMEOUT =
  parseInt(process.env.TRANSCRIPTION_TIMEOUT || "300", 10) * 1000; // Convert to milliseconds
const API_KEY = process.env.SPEECHMATICS_API_KEY || "";

const client = new BatchClient({
  apiKey: API_KEY,
  appId: "ummi-learning",
});

interface EvaluationResult {
  success: boolean;
  score?: number;
  feedback?: string;
  subject?: string;
  page?: number;
  mistakes?: {
    word: string;
    expected: string;
    got: string | null;
  }[];
  code?: string;
  message?: string;
  audioRecordingId?: number;
  evaluationResultId?: number;
}

// Helper function to wrap a promise with a timeout
function timeoutPromise<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Transcription timeout after ${ms}ms`));
    }, ms);

    promise.then(
      (res) => {
        clearTimeout(timer);
        resolve(res);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

export class AudioService {
  static async transcribeAndEvaluate(
    audioPath: string,
    evaluasiId: number,
  ): Promise<EvaluationResult> {
    if (!audioPath) {
      throw new Error("Audio path is required");
    }

    console.log(`Transcribing audio file: ${audioPath}`);

    // Determine the MIME type based on file extension
    const mimeType = this.getMimeType(audioPath);
    console.log(`Detected MIME type: ${mimeType}`);

    const blob = await openAsBlob(audioPath);
    const file = new Blob([blob], { type: mimeType }) as unknown as File;

    try {
      // Wrap the transcribe call with timeout
      const response = await timeoutPromise(
        client.transcribe(
          file,
          {
            transcription_config: {
              language: "ar",
              operating_point: "enhanced",
            },
          },
          "json-v2",
        ),
        TRANSCRIPTION_TIMEOUT,
      );

      let transcription = "";
      if (typeof response === "string") {
        transcription = response;
      } else {
        const typedResponse = response as unknown as {
          results: TranscriptionResult[];
        };
        transcription = typedResponse.results
          .map((r) => r.alternatives[0]?.content || "")
          .join(" ");
      }

      console.log(
        `Transcription result: ${transcription.substring(0, 100)}...`,
      );

      // Align hasil transcript dengan ayat Quran (simplified)
      const quranText = await this.getQuranText(evaluasiId);

      if (!quranText) {
        return {
          success: false,
          code: "ENOTFOUND",
          message: "This Model doesn't exist.",
        };
      }
      const mistakes = this.checkMistakes(transcription, quranText.teksArab);

      // Score evaluasi
      const score = Math.max(0, 100 - mistakes.length * 10);

      // Check if response has results to determine success
      const typedResponse = response as unknown as {
        results: TranscriptionResult[];
      };
      const hasResults =
        typeof response !== "string" && typedResponse.results?.length > 0;

      if (!hasResults) {
        return {
          success: false,
          message: "can't transcribe this. Please try again later!",
        };
      } else {
        return {
          success: true,
          score: score,
          feedback: getFeedbackByScore(score),
          subject: quranText.subject ?? "",
          page: quranText.page,
          mistakes: mistakes,
        };
      }
    } catch (error) {
      console.error("Transcription error:", error);

      // Handle timeout specifically
      if (error instanceof Error && error.message.includes("timeout")) {
        return {
          success: false,
          code: "ETIMEOUT",
          message: `Transcription timed out after ${TRANSCRIPTION_TIMEOUT / 1000} seconds. Please try again with a shorter audio file or check your connection.`,
        };
      }

      // Handle other errors
      return {
        success: false,
        code: "EUNKNOWN",
        message: `An error occurred during transcription: ${(error as Error).message}`,
      };
    }
  }

  private static async getQuranText(evaluasiId: number) {
    try {
      const evaluasiItem = await EvaluationItemModel.findById(evaluasiId);
      if (evaluasiItem) {
        return {
          tipe: evaluasiItem.tipe,
          teksArab: evaluasiItem.teks_arab,
          subject: evaluasiItem.pokok_bahasan,
          page: evaluasiItem.halaman,
        };
      } else {
        return;
      }
    } catch (error) {
      console.error("Error fetching Quran text from database:", error);
      return;
    }
  }

  private static checkMistakes(transcript: string, quranText: string) {
    const mistakes: {
      word: string;
      expected: string;
      got: string | null;
    }[] = [];
    const tWords = transcript.split(" ");
    const qWords = quranText.replace("۞", "").split(" ");

    qWords.forEach((word, idx) => {
      if (tWords[idx] !== word) {
        mistakes.push({ word, expected: word, got: tWords[idx] || null });
      }
    });

    return mistakes;
  }

  private static getMimeType(filePath: string): string {
    const ext = path.extname(filePath).toLowerCase();

    const mimeTypes: { [key: string]: string } = {
      ".mp3": "audio/mpeg",
      ".wav": "audio/wav",
      ".m4a": "audio/mp4",
      ".flac": "audio/flac",
      ".aac": "audio/aac",
      ".ogg": "audio/ogg",
      ".opus": "audio/opus",
      ".wma": "audio/x-ms-wma",
      ".aiff": "audio/x-aiff",
      ".aif": "audio/x-aiff",
      ".amr": "audio/amr",
      ".3gp": "audio/3gpp",
      ".mp4": "audio/mp4",
      ".m4p": "audio/mp4",
      ".m3a": "audio/mpeg",
    };

    return mimeTypes[ext] || "audio/wav"; // Default to wav if extension not recognized
  }
}
