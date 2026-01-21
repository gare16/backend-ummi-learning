import { prisma } from "../config/database";

export class MateriModel {
  static async findAll() {
    return await prisma.materi.findMany();
  }

  static async findById(id: number) {
    return await prisma.materi.findUnique({
      where: { id },
    });
  }

  static async findByHalaman(halaman: number) {
    return await prisma.materi.findUnique({
      where: { halaman },
    });
  }

  static async findByUrutan(urutan: number) {
    return await prisma.materi.findMany({
      where: { urutan },
    });
  }

  static async create(data: {
    halaman: number;
    judul: string;
    deskripsi?: string;
    urutan: number;
    is_active?: boolean;
  }) {
    return await prisma.materi.create({
      data,
    });
  }

  static async update(
    id: number,
    data: Partial<{
      judul: string;
      deskripsi: string;
      urutan: number;
      is_active: boolean;
      updated_at: Date;
    }>,
  ) {
    return await prisma.materi.update({
      where: { id },
      data,
    });
  }

  static async delete(id: number) {
    return await prisma.materi.delete({
      where: { id },
    });
  }
}
