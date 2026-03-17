const mongoose = require("mongoose");

const matchRequestSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    facility_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Facility",
      required: true,
    },
    play_date: { type: Date, required: true },
    play_time: { type: String, required: true },
    type: {
      type: String,
      enum: ["FIND_OPPONENT", "FIND_TEAMMATE"],
      default: "FIND_OPPONENT",
    },
    sport_type: {
      type: String,
      enum: ["FOOTBALL", "BADMINTON"],
      default: "FOOTBALL",
    },
    slots_needed: { type: Number, default: 1 },
    message: { type: String, default: "" },
    status: { type: String, enum: ["OPEN", "CLOSED"], default: "OPEN" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("MatchRequest", matchRequestSchema);
