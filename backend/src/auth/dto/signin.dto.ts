import { IsEmail, IsNotEmpty } from 'class-validator';

export class SigninDto {
  @IsEmail({}, { message: 'Enter a valid email' })
  email!: string;

  @IsNotEmpty({ message: 'Password is required' })
  password!: string;
}