import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  drive: { type: mongoose.Schema.Types.ObjectId, ref: "Drive", required: true },
  status: {
    type: String,
    enum: ["applied", "shortlisted", "interview", "selected", "rejected"],
    default: "applied"
  }
}, { timestamps: true });

applicationSchema.index({ student: 1, drive: 1 }, { unique: true });

export default mongoose.model("Application", applicationSchema);