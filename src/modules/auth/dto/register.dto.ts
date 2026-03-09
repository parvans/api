// Data Transfer Object  for user registration

import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from "class-validator";

export class RegisterDto {
    @IsEmail({},{ message: "Please enter a valid email" })
    @IsNotEmpty({ message: "Email is required" })
    email: string;

    @IsString()
    @IsNotEmpty({ message: "Password is required" })
    @MinLength(6, { message: "Password must be at least 6 characters" })
    @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,{
        message:"Password must contain at least one uppercase letter, one lowercase letter, one number and one special charecter"
    })
    password: string;

    @IsOptional()
    @IsString()
    firstName?:string;

    @IsOptional()
    @IsString()
    lastName?:string;
}