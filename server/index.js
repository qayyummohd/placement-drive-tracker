import express from "express";
import mongoose from "mongoose";
import Drive from "./Drive.js";
import authRoutes, { adminOnly } from "./auth.js";
import applicationRoutes from "./applications.js";
import { fileURLToPath } from "node:url";
const app = express();
app.use(express.json());
app.use(express.static(fileURLToPath(new URL("../client/dist", import.meta.url))));
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);

app.get("/api/drives", async (req, res) => {
  res.json(await Drive.find().sort({ deadline: 1 }));
});

app.post("/api/drives", adminOnly, async (req, res) => {
  res.status(201).json(await Drive.create(req.body));
});

app.put("/api/drives/:id", adminOnly, async (req, res) => {
  const drive = await Drive.findByIdAndUpdate(req.params.id, req.body,
    { returnDocument: "after", runValidators: true });
  if (!drive) return res.status(404).json({ error: "Drive not found" });
  res.json(drive);
});

app.delete("/api/drives/:id", adminOnly, async (req, res) => {
  const drive = await Drive.findByIdAndDelete(req.params.id);
  if (!drive) return res.status(404).json({ error: "Drive not found" });
  res.status(204).end();
});

app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ error: "Already exists" });
  const badInput = ["ValidationError", "CastError"].includes(err.name);
  res.status(err.status || (badInput ? 400 : 500)).json({ error: err.message });
});

await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/placement_tracker");
const PORT = process.env.PORT || 5000;
app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`Server running on port ${PORT}`);
});
app.listen(5000, () => console.log("Server running on port 5000"));