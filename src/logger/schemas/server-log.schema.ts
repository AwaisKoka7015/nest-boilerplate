import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ServerLogDocument = ServerLog & Document;

@Schema({ timestamps: true })
export class ServerLog {
  @Prop({ required: true })
  level: string;

  @Prop({ required: true })
  message: string;

  @Prop({ type: Object })
  meta: Record<string, any>;

  @Prop({ default: Date.now })
  timestamp: Date;

  @Prop()
  stack?: string;

  @Prop()
  hostname?: string;

  @Prop()
  service?: string;
}

export const ServerLogSchema = SchemaFactory.createForClass(ServerLog); 