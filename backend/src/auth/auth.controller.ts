import { Body, Controller, Post } from '@nestjs/common';
import { SignupDto } from "../auth/dto/signup.dto.js";
import { AuthService } from "./auth.service.js";

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('signup')
    signup(@Body() body: SignupDto) {
        return this.authService.signup(body);
    }
}
