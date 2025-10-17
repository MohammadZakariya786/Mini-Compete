import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { WorkerService } from './worker.service';
import { PrismaModule } from '../prisma.module';
import { ScheduleModule } from '@nestjs/schedule'; // 👈 Required for cron jobs

@Module({
  imports: [
    PrismaModule,
    ScheduleModule.forRoot(), // 👈 Enables cron globally (used in WorkerService)
    BullModule.registerQueue({
      name: 'registration', // Queue for confirmation + reminder jobs
    }),
  ],
  providers: [WorkerService],
})
export class WorkerModule {}
