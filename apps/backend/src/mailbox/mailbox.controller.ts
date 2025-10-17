import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma.service';

@Controller('api/mailbox')
export class MailboxController {
  constructor(private prisma: PrismaService) {}

  // returns mailbox rows for the logged-in user, newest first
  @UseGuards(JwtAuthGuard)
  @Get()
  async getMailbox(@Req() req: any) {
    const userId = req.user?.userId;
    if (!userId) return [];
    return this.prisma.mailBox.findMany({
      where: { userId },
      orderBy: { sentAt: 'desc' },
    });
  }
}
