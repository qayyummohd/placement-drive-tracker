import express from "express";
import jwt from "jsonwebtoken";
import Application from "./Application.js";
import Drive from "./Drive.js";
import User from "./User.js";
import { adminOnly } from "./auth.js";

const router = express.Router();

function studentOnly(req, res, next) {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: "Please log in" });
  }
  if (req.user.role !== "student")
    return res.status(403).json({ error: "Students only" });
  next();
}
router.get("/", adminOnly, async (req, res) => {
  res.json(await Application.find()
    .populate("student", "name email branch cgpa")
    .populate("drive", "company role"));
});
router.get("/mine", studentOnly, async (req, res) => {
  res.json(await Application.find({ student: req.user.id }).populate("drive"));
});

router.post("/:driveId", studentOnly, async (req, res) => {
  const drive = await Drive.findById(req.params.driveId);
  const student = await User.findById(req.user.id);
  if (!drive || !student) return res.status(404).json({ error: "Not found" });

  const oneDay = 24 * 60 * 60 * 1000;
  if (Date.now() >= drive.deadline.getTime() + oneDay)
    return res.status(400).json({ error: "Deadline has passed" });
  if (student.cgpa == null || student.cgpa < drive.minCgpa)
    return res.status(400).json({ error: "You are not eligible (CGPA)" });

  res.status(201).json(
    await Application.create({ student: student._id, drive: drive._id }));
});

router.put("/:id/status", adminOnly, async (req, res) => {
  const application = await Application.findByIdAndUpdate(req.params.id,
    { status: req.body?.status },
    { returnDocument: "after", runValidators: true });
  if (!application) return res.status(404).json({ error: "Not found" });
  res.json(application);
});

export default router;