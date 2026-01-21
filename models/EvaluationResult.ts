import { prisma } from "../config/database";

export class EvaluationResultModel {
  static async findAll() {
    return await prisma.evaluasi_results.findMany();
  }

  static async findById(id: number) {
    return await prisma.evaluasi_results.findUnique({
      where: { id },
    });
  }

  static async findByUserId(userId: number) {
    return await prisma.evaluasi_results.findMany({
      where: { user_id: userId },
    });
  }

  static async findByEvaluationId(evaluasiId: number) {
    return await prisma.evaluasi_results.findMany({
      where: { evaluasi_id: evaluasiId },
    });
  }

  static async create(data: {
    user_id: number;
    evaluasi_id: number;
    score: number;
    feedback?: string;
    audio_path?: string;
  }) {
    return await prisma.evaluasi_results.create({
      data: data,
    });
  }

  static async update(
    id: number,
    data: Partial<{
      score: number;
      feedback: string;
      audio_path: string;
      updated_at: Date;
    }>,
  ) {
    return await prisma.evaluasi_results.update({
      where: { id },
      data,
    });
  }

  static async delete(id: number) {
    return await prisma.evaluasi_results.delete({
      where: { id },
    });
  }
}
