import { Injectable, Logger } from '@nestjs/common';
import { Process, Processor } from '@nestjs/bull';
import { Job, Queue } from 'bullmq';
import { PrismaService } from '../prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import IORedis from 'ioredis';

@Processor('registration')
@Injectable()
export class WorkerService {
  private readonly logger = new Logger(WorkerService.name);
  private redis: IORedis;
  private queue: Queue;

  constructor(private prisma: PrismaService) {
    // Redis connection for queue
    this.redis = new IORedis();
    this.queue = new Queue('registration', { connection: this.redis });
  }

  // =====================================================
  // 1️⃣ Handle Registration Confirmation Jobs
  // =====================================================
  @Process('sendConfirmation')
  async handleSendConfirmation(job: Job) {
    const { registrationId, userId, competitionId, idempotencyKey } = job.data;

    this.logger.log(
      `🔹 Processing job #${job.id} | Registration ID: ${registrationId} | User ID: ${userId} | Competition ID: ${competitionId} | Idempotency-Key: ${idempotencyKey || 'N/A'}`
    );

    try {
      // Verify registration still exists
      const registration = await this.prisma.registration.findUnique({
        where: { id: registrationId },
      });
      if (!registration) throw new Error('Registration not found');

      // Fetch user and competition
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      const competition = await this.prisma.competition.findUnique({
        where: { id: competitionId },
      });
      if (!user || !competition) throw new Error('User or Competition not found');

      // Simulate sending confirmation (MailBox)
      await this.prisma.mailBox.create({
        data: {
          userId,
          to: `user${userId}@example.com`, // or user.email
          subject: `Registration Confirmed: ${competition.title}`,
          body: `Hello ${user.name}, your registration for "${competition.title}" is confirmed!`,
        },
      });

      this.logger.log(
        `✅ Confirmation sent for registration #${registrationId} (Idempotency-Key: ${idempotencyKey || 'N/A'})`
      );
    } catch (error) {
      this.logger.error(
        `❌ Failed confirmation job #${job.id} | Registration ID: ${job.data.registrationId} | Error: ${error.message}`
      );

      // Push to DLQ table
      await this.prisma.failedJob.create({
        data: {
          jobName: job.name,
          jobId: String(job.id),
          error: error.message,
        },
      });

      throw error; // trigger retry
    }
  }

  // =====================================================
  // 2️⃣ Handle Reminder Jobs
  // =====================================================
  @Process('sendReminder')
  async handleReminderJob(job: Job) {
    const { userId, competitionId } = job.data;

    try {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      const competition = await this.prisma.competition.findUnique({
        where: { id: competitionId },
      });
      if (!user || !competition) throw new Error('User or Competition not found');

      // Simulate reminder email
      await this.prisma.mailBox.create({
        data: {
          userId,
          to: `user${userId}@example.com`,
          subject: `Reminder: ${competition.title}`,
          body: `Hello ${user.name}, your registration deadline for "${competition.title}" is approaching.`,
        },
      });

      this.logger.log(
        `⏰ Reminder sent for user ${userId} for competition ${competitionId}`
      );
    } catch (error) {
      this.logger.error(
        `❌ Failed reminder job #${job.id} | User: ${job.data.userId} | Error: ${error.message}`
      );

      await this.prisma.failedJob.create({
        data: {
          jobName: job.name,
          jobId: String(job.id),
          error: error.message,
        },
      });

      throw error;
    }
  }

  // =====================================================
  // 3️⃣ Cron Job — Enqueue Reminder Jobs Every Minute (Dev)
  // =====================================================
  // @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT) // production
  @Cron(CronExpression.EVERY_MINUTE) // dev mode
  async enqueueReminderJobs() {
    const now = new Date();
    const upcoming = await this.prisma.competition.findMany({
      where: {
        regDeadline: {
          gte: now,
          lte: new Date(now.getTime() + 24 * 60 * 60 * 1000), // next 24h
        },
      },
    });

    for (const comp of upcoming) {
      const regs = await this.prisma.registration.findMany({
        where: { competitionId: comp.id },
      });

      for (const reg of regs) {
        await this.queue.add(
          'sendReminder',
          { userId: reg.userId, competitionId: comp.id },
          {
            attempts: 3, // retry up to 3 times
            backoff: { type: 'exponential', delay: 2000 }, // 2s, 4s, 8s
            removeOnFail: false,
          },
        );
      }
    }

    this.logger.log(`⏰ Reminder jobs enqueued for upcoming competitions`);
  }
}
