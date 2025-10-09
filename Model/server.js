import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import Research from "./models/Research.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected for Aseemasian Lab"))
  .catch(err => console.error("❌ MongoDB error:", err));

// Base route
app.get("/", (req, res) => {
  res.send("🧪 Aseemasian Lab Backend API running...");
});

// Add new research record
app.post("/api/research", async (req, res) => {
  try {
    const { title, field, description, authors } = req.body;
    const project = new Research({ title, field, description, authors });
    await project.save();
    res.status(201).json({ message: "Research added successfully", project });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all research
app.get("/api/research", async (req, res) => {
  try {
    const data = await Research.find().sort({ date: -1 });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a research entry
app.delete("/api/research/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await Research.findByIdAndDelete(id);
    res.json({ message: "Research entry deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Server start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Aseemasian Lab Backend running on port ${PORT}`));
