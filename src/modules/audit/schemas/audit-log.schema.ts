import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AuditLogDocument = HydratedDocument<AuditLog>;

@Schema({ collection: 'audit_logs', timestamps: false })
export class AuditLog {
  @Prop({ required: true })
  event!: string;

  @Prop({ required: true })
  entityId!: string;

  @Prop({ required: true })
  entityType!: string;

  @Prop({ required: true })
  performedBy!: string;

  @Prop({ required: true, default: () => new Date() })
  timestamp!: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
