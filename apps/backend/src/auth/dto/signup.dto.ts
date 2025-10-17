import { IsString, IsEmail, MinLength, IsIn } from 'class-validator';

export class SignupDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(4)
  password: string;

  @IsString()
  @IsIn(['participant', 'organizer'])
  role: 'participant' | 'organizer';
}
