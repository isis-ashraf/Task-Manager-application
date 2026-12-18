import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTaskDto } from '../auth/dto/create-task.dto.js';
import { UpdateTaskDto } from '../auth/dto/update-task.dto.js';


@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: number, dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: dto.title.trim(),
        description: dto.description,
        userId,
      },
    });
  }

  findAll(userId: number) {
    return this.prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async findOwnedOrThrow(userId: number, id: number) {
  const task = await this.prisma.task.findFirst({ where: { id, userId } });
  if (!task) {
    throw new NotFoundException('Task not found');
  }
  return task;
}

  async update(userId: number, id: number, dto: UpdateTaskDto) {
    await this.findOwnedOrThrow(userId, id);
    return this.prisma.task.update({
      where: { id },
      data: {
        title: dto.title?.trim(),
        description: dto.description,
        completed: dto.completed,
      },
    });
  }

  async remove(userId: number, id: number) {
    await this.findOwnedOrThrow(userId, id);
    await this.prisma.task.delete({ where: { id } });
  }
}