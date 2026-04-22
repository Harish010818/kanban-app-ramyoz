import mongoose from "mongoose";

const CardSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    status: String,
  },
  { timestamps: true }
);

export default mongoose.models.Card || mongoose.model("Card", CardSchema);