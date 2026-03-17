const mongoose = require("mongoose");

const facilitySchema = new mongoose.Schema(
  {
    owner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    sport_type: {
      type: String,
      enum: ["FOOTBALL", "BADMINTON"],
      required: true,
    },
    images: [{ type: String }],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    total_reviews: { type: Number, default: 0 },
    phone: { type: String, default: "" },
    open_time: { type: String, default: "06:00" },
    close_time: { type: String, default: "23:00" },
    latitude: { type: Number, default: 0 },
    longitude: { type: Number, default: 0 },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Facility", facilitySchema);
