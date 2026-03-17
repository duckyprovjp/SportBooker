const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    pitch_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pitch",
      required: true,
    },
    facility_id: { type: mongoose.Schema.Types.ObjectId, ref: "Facility" },
    booking_date: { type: Date, required: true },
    start_time: { type: String, required: true },
    end_time: { type: String, required: true },
    total_price: { type: Number, required: true },
    deposit_amount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["PENDING", "PAID", "CANCELLED", "COMPLETED"],
      default: "PENDING",
    },
    payment_method: {
      type: String,
      enum: ["CASH", "VNPAY", "MOMO"],
      default: "CASH",
    },
    qr_code: { type: String, default: "" },
    note: { type: String, default: "" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Booking", bookingSchema);
