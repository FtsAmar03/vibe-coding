import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IMatchPerformance extends Document {
  academyId: Types.ObjectId;
  matchId: Types.ObjectId;
  playerId: Types.ObjectId;
  score: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MatchPerformanceSchema = new Schema<IMatchPerformance>(
  {
    academyId: { type: Schema.Types.ObjectId, ref: 'Academy', required: true },
    matchId: { type: Schema.Types.ObjectId, ref: 'Match', required: true },
    playerId: { type: Schema.Types.ObjectId, ref: 'Player', required: true },
    score: { type: Number, required: true, min: 0 },
    notes: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

MatchPerformanceSchema.index({ matchId: 1, playerId: 1 }, { unique: true });
MatchPerformanceSchema.index({ playerId: 1 });

export const MatchPerformance: Model<IMatchPerformance> =
  mongoose.models.MatchPerformance ||
  mongoose.model<IMatchPerformance>('MatchPerformance', MatchPerformanceSchema);
