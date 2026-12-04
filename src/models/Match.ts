import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IMatch extends Document {
  academyId: Types.ObjectId;
  relatedSessionId: Types.ObjectId;
  matchDate: Date;
  sport: string;
  opponentName: string;
  createdAt: Date;
  updatedAt: Date;
}

const MatchSchema = new Schema<IMatch>(
  {
    academyId: { type: Schema.Types.ObjectId, ref: 'Academy', required: true },
    relatedSessionId: { type: Schema.Types.ObjectId, ref: 'Session', required: true },
    matchDate: { type: Date, required: true },
    sport: { type: String, required: true, trim: true },
    opponentName: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

MatchSchema.index({ academyId: 1, matchDate: -1 });
MatchSchema.index({ relatedSessionId: 1 });

export const Match: Model<IMatch> =
  mongoose.models.Match || mongoose.model<IMatch>('Match', MatchSchema);
