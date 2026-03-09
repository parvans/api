import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Decorator that makes a module global-scoped.
@Module({
  providers: [PrismaService],
  exports:[PrismaService]
})
export class PrismaModule {}
