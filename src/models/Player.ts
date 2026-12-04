import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IPlayer extends Document {
  academyId: Types.ObjectId;
  userId?: Types.ObjectId | null;
  fullName: string;
  age: number;
  sport: string;
  createdAt: Date;
  updatedAt: Date;
}

const PlayerSchema = new Schema<IPlayer>(
  {
    academyId: { type: Schema.Types.ObjectId, ref: 'Academy', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    fullName: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 5, max: 60 },
    sport: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

PlayerSchema.index({ academyId: 1, sport: 1 });
PlayerSchema.index({ academyId: 1, fullName: 1 });
PlayerSchema.index({ userId: 1 }, { unique: true, sparse: true });

export const Player: Model<IPlayer> =
  mongoose.models.Player || mongoose.model<IPlayer>('Player', PlayerSchema);
