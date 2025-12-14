import mongoose, { Schema, Document } from "mongoose";

export interface TaskDocument extends Document {
  title: string;
  description?: string;
  category: string;       // now just a string
  priority: number;
  dueAt?: Date;
  status: "pending" | "completed";
}

const taskSchema = new Schema<TaskDocument>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    category: { type: String, required: true, trim: true },  // simple string category
    priority: { type: Number, default: 0 },
    dueAt: { type: Date },
    status: { type: String, enum: ["pending", "completed"], default: "pending" },
  },
  { timestamps: true }
);

export default mongoose.model<TaskDocument>("Task", taskSchema);
