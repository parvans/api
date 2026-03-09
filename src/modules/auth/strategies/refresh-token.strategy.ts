import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy , ExtractJwt} from "passport-jwt";
import { PrismaService } from "src/prisma/prisma.service";
import { Request } from "express";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import * as bcrypt from "bcrypt";

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(Strategy, 'jwt-refresh'){
    constructor(
        private configService:ConfigService,
        private prisma:PrismaService
    ){
        super({
            jwtFormRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_REFRESH_SECRET'),
            passReqToCallback: true,
        })
    }  

    // validate refresh token
    async validate(req:Request, payload:{sub:string, email:string}){
        console.log("RefreshTokenStrategy validate called");
        console.log("Payload : ",{sub:payload.sub, email:payload.email});

        const authHeader = req.headers.authorization;
        if(!authHeader){
            console.log("No authorization header found.");
            throw new UnauthorizedException("Refresh Token not found in request");
        }

        const refreshToken = authHeader.replace('Bearer ', '').trim();

        if(!refreshToken){
            throw new UnauthorizedException("Refresh Token is emptu after extrction");
        }

        const user = await this.prisma.user.findUnique({
            where:{ id: payload.sub },
            select:{
                id:true,
                email:true,
                role:true,
                refreshToken:true
            }
        });

        if(!user || !user.refreshToken){
            throw new UnauthorizedException("Invalid refresh token");
        }

        const refreshTokenMatches = await bcrypt.compare(refreshToken, user.refreshToken);

        if(!refreshTokenMatches){
            throw new UnauthorizedException("Invalid refresh token not matching stored token");
        }

        return {
            id:user.id,
            email:user.email,
            role:user.role
        }
    }

    
}   