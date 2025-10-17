import { IsString, IsInt, IsDateString, IsOptional } from 'class-validator';

export class CreateCompetitionDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsInt()
  capacity: number;

  @IsDateString()
  regDeadline: string;

  @IsOptional()
  @IsString({ each: true })
  tags?: string[];
}
