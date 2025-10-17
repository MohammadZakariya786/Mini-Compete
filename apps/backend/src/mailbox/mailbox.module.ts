import { Module } from '@nestjs/common';
import { MailboxController } from './mailbox.controller';
import { PrismaModule } from '../prisma.module';
import { GlobalJwtModule } from '../jwt.module';

@Module({
  imports: [PrismaModule, GlobalJwtModule],
  controllers: [MailboxController],
})
export class MailboxModule {}
