import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as winston from 'winston';
import * as DailyRotateFile from 'winston-daily-rotate-file';
import { ServerLog, ServerLogDocument } from './schemas/server-log.schema';

// Custom MongoDB Transport for Winston
class MongoDbTransport extends winston.transports.Stream {
  private serverLogModel: Model<ServerLogDocument>;

  constructor(opts: any) {
    super(opts);
    this.serverLogModel = opts.serverLogModel;
  }

  log(info: any, callback: () => void) {
    setImmediate(() => {
      this.emit('logged', info);
    });

    // Only log errors to MongoDB
    if (info.level === 'error') {
      this.saveToMongoDB(info).catch(console.error);
    }

    callback();
  }

  private async saveToMongoDB(logEntry: any) {
    try {
      const serverLog = new this.serverLogModel({
        level: logEntry.level,
        message: logEntry.message,
        meta: logEntry.meta || {},
        timestamp: new Date(logEntry.timestamp),
        stack: logEntry.stack,
        hostname: logEntry.hostname,
        service: 'nestjs-boilerplate',
      });
      await serverLog.save();
    } catch (error) {
      console.error('Failed to save log to MongoDB:', error);
    }
  }
}

@Injectable()
export class LoggerService implements NestLoggerService {
  private logger: winston.Logger;

  constructor(
    private configService: ConfigService,
    @InjectModel(ServerLog.name) private serverLogModel: Model<ServerLogDocument>,
  ) {
    this.createLogger();
  }

  private createLogger() {
    const logLevel = this.configService.get<string>('logging.level', 'info');
    const logToConsole = this.configService.get<boolean>('logging.toConsole', true);
    const logToFile = this.configService.get<boolean>('logging.toFile', true);
    const logToMongoDB = this.configService.get<boolean>('logging.toMongoDB', true);

    const transports: winston.transport[] = [];

    // Console transport
    if (logToConsole) {
      transports.push(
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.timestamp(),
            winston.format.printf(({ timestamp, level, message, ...meta }) => {
              return `${timestamp} [${level}]: ${message} ${
                Object.keys(meta).length ? JSON.stringify(meta, null, 2) : ''
              }`;
            }),
          ),
        }),
      );
    }

    // File transport with rotation
    if (logToFile) {
      transports.push(
        new DailyRotateFile({
          filename: 'logs/application-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          zippedArchive: true,
          maxSize: '20m',
          maxFiles: '7d',
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),
      );
    }

    // MongoDB transport for errors
    if (logToMongoDB) {
      transports.push(
        new MongoDbTransport({
          serverLogModel: this.serverLogModel,
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),
      );
    }

    this.logger = winston.createLogger({
      level: logLevel,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json(),
      ),
      transports,
    });
  }

  log(message: string, meta?: any) {
    this.logger.info(message, meta);
  }

  error(message: string, trace?: string, meta?: any) {
    this.logger.error(message, { trace, ...meta });
  }

  warn(message: string, meta?: any) {
    this.logger.warn(message, meta);
  }

  debug(message: string, meta?: any) {
    this.logger.debug(message, meta);
  }

  verbose(message: string, meta?: any) {
    this.logger.verbose(message, meta);
  }
} 