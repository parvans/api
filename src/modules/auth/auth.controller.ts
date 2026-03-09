import { Body, Controller, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { GetUser } from 'src/common/decorators/get-user.decorator';

@Controller('auth')
export class AuthController {

    constructor(private readonly authService: AuthService){}


    // Register API
    async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto>{
        return await this.authService.register(registerDto);
    }

    // Refresh access token API
    @UseGuards(RefreshTokenGuard) // You can add a guard here to protect the refresh endpoint if needed
    async refresh(@GetUser('id') userId:string): Promise<AuthResponseDto>{
        return await this.authService.refresh(userId);
    }
}
