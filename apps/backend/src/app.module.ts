import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { CompetitionsModule } from './competitions/competitions.module';
import { WorkerModule } from './worker/worker.module';
import { PrismaModule } from './prisma.module';
import { GlobalJwtModule } from './jwt.module';
import { MailboxModule } from './mailbox/mailbox.module';

@Module({
  imports: [
    PrismaModule,
    GlobalJwtModule,
    AuthModule,
    CompetitionsModule,
    WorkerModule, // WorkerModule already contains ScheduleModule.forRoot()
    MailboxModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
