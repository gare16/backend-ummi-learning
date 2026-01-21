import { prisma } from "../config/database";
import type UserRoles from "../enums/user_roles";

export class UserModel {
  static async findAll() {
    return await prisma.users.findMany();
  }

  static async findById(id: number) {
    return await prisma.users.findUnique({
      where: { id },
    });
  }

  static async findByNama(nama: string) {
    return await prisma.users.findUnique({
      where: { nama },
    });
  }

  static async create(data: {
    nama: string;
    password: string;
    kelas?: string;
    role?: UserRoles;
    is_active?: boolean;
  }) {
    return await prisma.users.create({
      data,
    });
  }

  static async update(
    id: number,
    data: Partial<{
      nama: string;
      password: string;
      kelas: string;
      role: UserRoles;
      is_active: boolean;
      last_login: Date;
    }>,
  ) {
    return await prisma.users.update({
      where: { id },
      data,
    });
  }

  static async delete(id: number) {
    return await prisma.users.delete({
      where: { id },
    });
  }
}
