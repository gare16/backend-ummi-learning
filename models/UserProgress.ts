import { prisma } from "../config/database";
import type StatusUserProgress from "../enums/status_user_progress";

export class UserProgressModel {
  static async findAll() {
    return await prisma.user_progress.findMany();
  }

  static async findById(id: number) {
    return await prisma.user_progress.findUnique({
      where: { id },
    });
  }

  static async findByUserId(userId: number) {
    return await prisma.user_progress.findMany({
      where: { user_id: userId },
    });
  }

  static async findByUserAndMateri(userId: number, materiId: number) {
    return await prisma.user_progress.findUnique({
      where: {
        user_id_materi_id: {
          user_id: userId,
          materi_id: materiId,
        },
      },
    });
  }

  static async create(data: {
    user_id: number;
    materi_id: number;
    status?: StatusUserProgress;
    progress_persen?: number;
    completed_at?: Date;
  }) {
    return await prisma.user_progress.create({
      data,
    });
  }

  static async update(
    id: number,
    data: Partial<{
      status: StatusUserProgress;
      progress_persen: number;
      completed_at: Date;
      updated_at: Date;
    }>,
  ) {
    return await prisma.user_progress.update({
      where: { id },
      data,
    });
  }

  static async delete(id: number) {
    return await prisma.user_progress.delete({
      where: { id },
    });
  }
}
