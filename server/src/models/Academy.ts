import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAcademy extends Document {
  name: string;
  location?: string;
  sports: string[];
  createdAt: Date;
  updatedAt: Date;
}

const AcademySchema = new Schema<IAcademy>(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, trim: true, default: 'Dumka, Jharkhand' },
    sports: { type: [String], required: true, default: ['Football', 'Cricket'] },
  },
  { timestamps: true }
);

AcademySchema.index({ name: 1 });

export const Academy: Model<IAcademy> =
  mongoose.models.Academy || mongoose.model<IAcademy>('Academy', AcademySchema);
