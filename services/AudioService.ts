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

export class AudioService {
  static async transcribeAndEvaluate(
    audioPath: string,
    evaluasiId: number,
  ): Promise<EvaluationResult> {
    if (!audioPath) {
      throw new Error("Audio path is required");
    }

    // Determine the MIME type based on file extension
    const mimeType = this.getMimeType(audioPath);
    const blob = await openAsBlob(audioPath);
    const file = new Blob([blob], { type: mimeType }) as unknown as File;

    const response = await client.transcribe(
      file,
      {
        transcription_config: {
          language: "ar",
          operating_point: "enhanced",
        },
      },
      "json-v2",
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
    // const typedResponse = response as unknown as {
    //   results: TranscriptionResult[];
    // };
    // const hasResults =
    //   typeof response !== "string" && typedResponse.results?.length > 0;

    if (!score) {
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
