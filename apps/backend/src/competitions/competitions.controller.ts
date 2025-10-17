import { Body, Controller, Post, Param, UseGuards, Req, Headers, Get } from '@nestjs/common';
import { CompetitionsService } from './competitions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateCompetitionDto } from './dto/create-competition.dto';

@Controller('api/competitions')
export class CompetitionsController {
  constructor(private readonly competitionsService: CompetitionsService) {}

  // ---------------- CREATE ----------------
  @UseGuards(JwtAuthGuard)
  @Post()
  createCompetition(@Body() dto: CreateCompetitionDto, @Req() req: any) {
    return this.competitionsService.createCompetition(dto, req.user);
  }

  // ---------------- REGISTER ----------------
  @UseGuards(JwtAuthGuard)
  @Post(':id/register')
  register(
    @Param('id') id: string,
    @Req() req: any,
    @Headers('Idempotency-Key') idempotencyKey?: string,
  ) {
    return this.competitionsService.register(+id, req.user, idempotencyKey);
  }

  // ---------------- GET ALL COMPETITIONS ----------------
  @Get()
  getAllCompetitions() {
    return this.competitionsService.getAllCompetitions();
  }

  // ---------------- GET COMPETITION BY ID ----------------
  @Get(':id')
  getCompetitionById(@Param('id') id: string) {
    return this.competitionsService.getCompetitionById(+id);
  }
}
