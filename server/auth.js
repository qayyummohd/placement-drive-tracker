import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./User.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  const { name, email, password, branch, cgpa } = req.body || {};
  if (!password || password.length < 6)
    return res.status(400).json({ error: "Password needs 6+ characters" });

  const hash = await bcrypt.hash(password, 10);
  await User.create({ name, email, password: hash, branch, cgpa });
  res.status(201).json({ message: "Registered" });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(String(password), user.password)))
    return res.status(401).json({ error: "Wrong email or password" });

  const token = jwt.sign({ id: user._id, role: user.role },
    process.env.JWT_SECRET, { expiresIn: "1d" });
  res.json({ token, role: user.role });
});

export function adminOnly(req, res, next) {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: "Please log in" });
  }
  if (req.user.role !== "admin")
    return res.status(403).json({ error: "Admins only" });
  next();
}

export default router;