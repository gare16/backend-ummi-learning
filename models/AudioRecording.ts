import { prisma } from "../config/database";

export class AudioRecordingModel {
  static async findAll() {
    return await prisma.audio_recordings.findMany();
  }

  static async findById(id: number) {
    return await prisma.audio_recordings.findUnique({
      where: { id },
    });
  }

  static async findByUserId(userId: number) {
    return await prisma.audio_recordings.findMany({
      where: { user_id: userId },
    });
  }

  static async countByUserIdAndEvaluationIdAndDate(
    userId: number,
    evaluasiId: number,
    date: Date,
  ) {
    // Set the date range for the specific day
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await prisma.audio_recordings.count({
      where: {
        user_id: userId,
        evaluasi_id: evaluasiId,
        recorded_at: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });
  }

  static async create(data: {
    user_id: number;
    evaluasi_id: number;
    file_name: string;
    file_path: string;
    file_size: number;
    duration: number;
    mime_type: string;
    score?: number;
    is_passed?: boolean;
    attempt_number?: number;
    feedback?: string;
    recorded_at: Date;
  }) {
    return await prisma.audio_recordings.create({
      data,
    });
  }

  static async update(
    id: number,
    data: Partial<{
      score: number;
      is_passed: boolean;
      feedback: string;
      updated_at: Date;
    }>,
  ) {
    return await prisma.audio_recordings.update({
      where: { id },
      data,
    });
  }

  static async delete(id: number) {
    return await prisma.audio_recordings.delete({
      where: { id },
    });
  }
}
