import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type AttendanceStatus = 'Present' | 'Absent';

export interface IAttendance extends Document {
  academyId: Types.ObjectId;
  sessionId: Types.ObjectId;
  playerId: Types.ObjectId;
  status: AttendanceStatus;
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    academyId: { type: Schema.Types.ObjectId, ref: 'Academy', required: true },
    sessionId: { type: Schema.Types.ObjectId, ref: 'Session', required: true },
    playerId: { type: Schema.Types.ObjectId, ref: 'Player', required: true },
    status: { type: String, required: true, enum: ['Present', 'Absent'] },
  },
  { timestamps: true }
);

AttendanceSchema.index({ sessionId: 1, playerId: 1 }, { unique: true });
AttendanceSchema.index({ playerId: 1, status: 1 });

export const Attendance: Model<IAttendance> =
  mongoose.models.Attendance || mongoose.model<IAttendance>('Attendance', AttendanceSchema);
