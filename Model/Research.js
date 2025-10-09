import mongoose from "mongoose";

const researchSchema = new mongoose.Schema({
  title: { type: String, required: true },
  field: { type: String, required: true },
  description: { type: String },
  date: { type: Date, default: Date.now },
  authors: [String]
});

export default mongoose.model("Research", researchSchema);
