import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ServerLog, ServerLogDocument } from './schemas/server-log.schema';
import { LoggerService } from './logger.service';

@Injectable()
export class LogCleanupService {
  constructor(
    @InjectModel(ServerLog.name) private serverLogModel: Model<ServerLogDocument>,
    private logger: LoggerService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async cleanupOldLogs() {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    try {
      const result = await this.serverLogModel.deleteMany({
        timestamp: { $lt: sevenDaysAgo },
      });

      this.logger.log(
        `Log cleanup completed. Deleted ${result.deletedCount} logs older than 7 days`,
        { 
          deletedCount: result.deletedCount,
          cutoffDate: sevenDaysAgo.toISOString(),
        },
      );
    } catch (error) {
      this.logger.error(
        'Failed to cleanup old logs',
        error.stack,
        { error: error.message },
      );
    }
  }

  // Manual cleanup method
  async manualCleanup(days: number = 7) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    try {
      const result = await this.serverLogModel.deleteMany({
        timestamp: { $lt: cutoffDate },
      });

      this.logger.log(
        `Manual log cleanup completed. Deleted ${result.deletedCount} logs older than ${days} days`,
        { 
          deletedCount: result.deletedCount,
          cutoffDate: cutoffDate.toISOString(),
          days,
        },
      );

      return result;
    } catch (error) {
      this.logger.error(
        'Failed to perform manual log cleanup',
        error.stack,
        { error: error.message, days },
      );
      throw error;
    }
  }
} 