import mongoose from "mongoose";

const driveSchema = new mongoose.Schema({
  company: { type: String, required: true, trim: true },
  role: { type: String, required: true },
  packageLpa: { type: Number, min: 0 },
  minCgpa: { type: Number, default: 0, min: 0, max: 10 },
  deadline: { type: Date, required: true }
}, { timestamps: true });

export default mongoose.model("Drive", driveSchema);