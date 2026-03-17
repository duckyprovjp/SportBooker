const mongoose = require("mongoose");

const pitchSchema = new mongoose.Schema(
  {
    facility_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Facility",
      required: true,
    },
    pitch_name: { type: String, required: true, trim: true },
    pitch_type: { type: String, default: "standard" },
    price_per_hour: { type: Number, required: true },
    peak_price_per_hour: { type: Number, default: 0 },
    peak_start_time: { type: String, default: "17:00" },
    peak_end_time: { type: String, default: "20:00" },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Pitch", pitchSchema);
