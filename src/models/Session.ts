import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type SessionStatus = 'Open' | 'Closed';

export interface ISession extends Document {
  academyId: Types.ObjectId;
  date: Date;
  sport: string;
  status: SessionStatus;
  closedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const SessionSchema = new Schema<ISession>(
  {
    academyId: { type: Schema.Types.ObjectId, ref: 'Academy', required: true },
    date: { type: Date, required: true },
    sport: { type: String, required: true, trim: true },
    status: { type: String, required: true, enum: ['Open', 'Closed'], default: 'Open' },
    closedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

SessionSchema.index({ academyId: 1, date: 1, sport: 1 }, { unique: true });
SessionSchema.index({ academyId: 1, status: 1, sport: 1 });

export const Session: Model<ISession> =
  mongoose.models.Session || mongoose.model<ISession>('Session', SessionSchema);
