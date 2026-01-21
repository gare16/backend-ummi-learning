import { prisma } from "../config/database";

export class DailyAttemptLimitModel {
  static async findAll() {
    return await prisma.daily_attempt_limits.findMany();
  }

  static async findById(id: number) {
    return await prisma.daily_attempt_limits.findUnique({
      where: { id },
    });
  }

  static async findByUserId(userId: number) {
    return await prisma.daily_attempt_limits.findMany({
      where: { user_id: userId },
    });
  }

  static async findByUserIdAndEvaluationId(userId: number, evaluasiId: number) {
    return await prisma.daily_attempt_limits.findMany({
      where: {
        user_id: userId,
        evaluasi_id: evaluasiId,
      },
    });
  }

  static async findByUserIdAndDate(userId: number, date: Date) {
    // Format the date to match the Date field in the database (without time)
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await prisma.daily_attempt_limits.findMany({
      where: {
        user_id: userId,
        attempt_date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });
  }

  static async findByUserIdAndEvaluationIdAndDate(
    userId: number,
    evaluasiId: number,
    date: Date,
  ) {
    // Format the date to match the Date field in the database (without time)
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await prisma.daily_attempt_limits.findUnique({
      where: {
        user_id_evaluasi_id_attempt_date: {
          user_id: userId,
          evaluasi_id: evaluasiId,
          attempt_date: startOfDay,
        },
      },
    });
  }

  static async create(data: {
    user_id: number;
    evaluasi_id: number;
    attempt_date: Date;
    attempt_count?: number;
  }) {
    return await prisma.daily_attempt_limits.create({
      data: {
        ...data,
        attempt_count: data.attempt_count ?? 1,
      },
    });
  }

  static async incrementAttempt(
    userId: number,
    evaluasiId: number,
    date: Date,
  ) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    return await prisma.daily_attempt_limits.upsert({
      where: {
        user_id_evaluasi_id_attempt_date: {
          user_id: userId,
          evaluasi_id: evaluasiId,
          attempt_date: startOfDay,
        },
      },
      update: {
        attempt_count: {
          increment: 1,
        },
        updated_at: new Date(),
      },
      create: {
        user_id: userId,
        evaluasi_id: evaluasiId,
        attempt_date: startOfDay,
        attempt_count: 1,
      },
    });
  }

  static async update(
    id: number,
    data: Partial<{
      attempt_count: number;
      updated_at: Date;
    }>,
  ) {
    return await prisma.daily_attempt_limits.update({
      where: { id },
      data,
    });
  }

  static async delete(id: number) {
    return await prisma.daily_attempt_limits.delete({
      where: { id },
    });
  }

  static async resetDailyAttempts(
    userId: number,
    evaluasiId: number,
    date: Date,
  ) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    return await prisma.daily_attempt_limits.updateMany({
      where: {
        user_id: userId,
        evaluasi_id: evaluasiId,
        attempt_date: startOfDay,
      },
      data: {
        attempt_count: 1,
        updated_at: new Date(),
      },
    });
  }
}
