import { Body, Controller, Post, BadRequestException, Get, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma.service';

@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  // ---------------- SIGNUP ----------------
  @Post('signup')
  async signup(@Body() dto: SignupDto) {
    try {
      return await this.authService.signup(dto.name, dto.email, dto.password, dto.role);
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }
  }

  // ---------------- LOGIN ----------------
  @Post('login')
  async login(@Body() dto: LoginDto) {
    try {
      return await this.authService.login(dto.email, dto.password);
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }
  }

  // ---------------- ME (Get current user) ----------------
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Req() req: any) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: req.user.userId },
      });
      if (!user) throw new BadRequestException('User not found');
      return user;
    } catch (error: any) {
      throw new BadRequestException(error.message);
    }
  }
}
