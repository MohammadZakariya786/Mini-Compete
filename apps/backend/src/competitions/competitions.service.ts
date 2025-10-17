import { Injectable, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateCompetitionDto } from './dto/create-competition.dto';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';

@Injectable()
export class CompetitionsService {
  private queue: Queue;
  private redis: IORedis;

  constructor(private prisma: PrismaService) {
    // Single Redis connection for both queue + caching
    this.redis = new IORedis();
    this.queue = new Queue('registration', { connection: this.redis });
  }

  async createCompetition(dto: CreateCompetitionDto, user: any) {
    if (user.role !== 'organizer') {
      throw new ForbiddenException('Only organizers can create competitions');
    }

    return this.prisma.competition.create({
      data: {
        ...dto,
        regDeadline: new Date(dto.regDeadline),
      },
    });
  }

  async register(compId: number, user: any, idempotencyKey?: string) {
    if (user.role !== 'participant') {
      throw new ForbiddenException('Only participants can register');
    }

    // 🧩 Step 1: Unique Redis key for idempotency
    const idemKey = `idempotency:${user.userId}:${compId}:${idempotencyKey || 'default'}`;

    // 🧩 Step 2: Return cached response if already processed
    const cached = await this.redis.get(idemKey);
    if (cached) {
      console.log('♻️ Idempotent request detected — returning cached response');
      return JSON.parse(cached);
    }

    // 🧩 Step 3: Lock to prevent concurrent requests
const lockKey = `${idemKey}:lock`;

// Use string-based call to bypass strict typing mismatch
const lock = await (this.redis as any).set(lockKey, 'locked', 'EX', 5, 'NX');
if (!lock) {
  throw new ConflictException('Duplicate registration in progress');
}


    try {
      // 🧩 Step 4: Atomic DB transaction
      const registration = await this.prisma.$transaction(async (tx) => {
        const competition = await tx.competition.findUnique({
          where: { id: compId },
          include: { registrations: true },
        });

        if (!competition) throw new ConflictException('Competition not found');
        if (competition.registrations.length >= competition.capacity)
          throw new ConflictException('Competition full');

        const alreadyRegistered = competition.registrations.find(
          (r) => r.userId === user.userId,
        );
        if (alreadyRegistered) throw new ConflictException('Already registered');

        const reg = await tx.registration.create({
          data: {
            userId: user.userId,
            competitionId: compId,
          },
        });

        // 📨 Send confirmation job to queue
        await this.queue.add('sendConfirmation', {
          registrationId: reg.id,
          userId: user.userId,
          competitionId: compId,
          idempotencyKey: idempotencyKey || null,
        });

        return reg;
      });

      // 🧩 Step 5: Cache result for idempotent replays
      await this.redis.set(idemKey, JSON.stringify(registration), 'EX', 3600);

      return registration;
    } finally {
      // 🧩 Step 6: Release the lock
      await this.redis.del(lockKey);
    }
  }

  // ---------------- GET ALL COMPETITIONS ----------------
async getAllCompetitions() {
  return this.prisma.competition.findMany({
    orderBy: { id: 'desc' },
  });
}

// ---------------- GET COMPETITION BY ID ----------------
async getCompetitionById(id: number) {
  const competition = await this.prisma.competition.findUnique({
    where: { id },
    include: { registrations: true },
  });

  if (!competition) {
    throw new ConflictException('Competition not found');
  }

  return competition;
}

}
