import { prisma } from "../config/database";
import type TypeEvaluateItem from "../enums/type_evaluate_items";

export class EvaluationItemModel {
  static async findAll() {
    return await prisma.evaluasi_items.findMany();
  }

  static async findById(id: number) {
    return await prisma.evaluasi_items.findUnique({
      where: { id },
    });
  }

  static async findByTipe(tipe: TypeEvaluateItem) {
    return await prisma.evaluasi_items.findMany({
      where: {
        tipe: tipe,
      },
    });
  }

  static async findByHalaman(halaman: number) {
    return await prisma.evaluasi_items.findMany({
      where: { halaman },
    });
  }

  static async create(data: {
    halaman: number;
    urutan: number;
    tipe: TypeEvaluateItem;
    teks_arab: string;
    transliterasi?: string;
    pokok_bahasan?: string;
    is_active?: boolean;
  }) {
    return await prisma.evaluasi_items.create({
      data,
    });
  }

  static async update(
    id: number,
    data: Partial<{
      halaman: number;
      urutan: number;
      tipe: TypeEvaluateItem;
      teks_arab: string;
      transliterasi: string;
      pokok_bahasan: string;
      is_active: boolean;
      updated_at: Date;
    }>,
  ) {
    return await prisma.evaluasi_items.update({
      where: { id },
      data,
    });
  }

  static async delete(id: number) {
    return await prisma.evaluasi_items.delete({
      where: { id },
    });
  }
}
