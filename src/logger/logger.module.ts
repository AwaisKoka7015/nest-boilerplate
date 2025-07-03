import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { LoggerService } from './logger.service';
import { ServerLog, ServerLogSchema } from './schemas/server-log.schema';
import { LogCleanupService } from './log-cleanup.service';

@Global()
@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([
      { name: ServerLog.name, schema: ServerLogSchema },
    ]),
  ],
  providers: [LoggerService, LogCleanupService],
  exports: [LoggerService],
})
export class LoggerModule {} 