import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type UserRole = 'Coach' | 'Player' | 'Scout';

export interface IUser extends Document {
  academyId: Types.ObjectId;
  email: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    academyId: { type: Schema.Types.ObjectId, ref: 'Academy', required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    fullName: { type: String, required: true, trim: true },
    role: { type: String, required: true, enum: ['Coach', 'Player', 'Scout'] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

UserSchema.index({ academyId: 1, role: 1 });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
