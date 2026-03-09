import { ConflictException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { JwtService } from "@nestjs/jwt";
@Injectable()
export class AuthService {

    private readonly SALT_ROUND = 12;

    constructor(
        private prisma:PrismaService,
        private jwtService:JwtService,
    ){}
    // register new user
    async register(registerDto:RegisterDto):Promise<AuthResponseDto>{
        const {email, password, firstName, lastName} = registerDto;

        const existUser = await this.prisma.user.findUnique({
            where:{ email }
        });

        if(existUser){
            throw new ConflictException("User with this email already exist")
        }

        try {
            const hashPassword = await bcrypt.hash(password, this.SALT_ROUND);
            const newUser = await this.prisma.user.create({
                data:{
                    email,
                    password:hashPassword,
                    firstName,
                    lastName

                },
                select:{
                    id:true,
                    email:true,
                    firstName:true,
                    lastName:true,
                    role:true,
                    password:false
                }
            });

            const tokens = await this.generateTokens(newUser.id, newUser.email);

            await this.updateRefreshToken(newUser.id, tokens.refreshToken);

            return {
                accessToken:tokens.accessToken,
                refreshToken:tokens.refreshToken,
                user:{
                    id:newUser.id,
                    email:newUser.email,
                    firstname:newUser.firstName,
                    lastname:newUser.lastName,
                    role:newUser.role
                }
            }
        } catch (error) {
            console.error("Error during user registration :", error);
            throw new InternalServerErrorException("An error occurred while registering the user");   
        }

    }

    private async generateTokens(userId:string, email:string):Promise<{accessToken:string, refreshToken:string}>{
        const payload = {sub:userId, email};
        const refreshId = randomBytes(16).toString("hex");
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload,{expiresIn:'15m'}),
            this.jwtService.signAsync({...payload, refreshId},{expiresIn:'7d'}),
        ]);

        return {
            accessToken,
            refreshToken
        }
    }

    async updateRefreshToken(userId:string, refreshToken:string):Promise<void>{
        await this.prisma.user.update({
            where:{id:userId},
            data:{
                refreshToken
            }
        })            
    }

    async refresh(userId:string):Promise<AuthResponseDto>{
        
    }
}
