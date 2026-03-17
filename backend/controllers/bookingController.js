const Booking = require("../models/Booking");
const Pitch = require("../models/Pitch");
const QRCode = require("qrcode");

// @desc    Create booking
// @route   POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const {
      pitch_id,
      booking_date,
      start_time,
      end_time,
      payment_method,
      note,
    } = req.body;

    // Check if slot is available
    const conflict = await Booking.findOne({
      pitch_id,
      booking_date: new Date(booking_date),
      status: { $nin: ["CANCELLED"] },
      $or: [{ start_time: { $lt: end_time }, end_time: { $gt: start_time } }],
    });

    if (conflict) {
      return res.status(400).json({ message: "Khung giờ này đã được đặt" });
    }

    // Calculate price
    const pitch = await Pitch.findById(pitch_id);
    if (!pitch) return res.status(404).json({ message: "Không tìm thấy sân" });

    const startHour = parseInt(start_time.split(":")[0]);
    const endHour = parseInt(end_time.split(":")[0]);
    const hours = endHour - startHour;

    const peakStart = parseInt(pitch.peak_start_time.split(":")[0]);
    const peakEnd = parseInt(pitch.peak_end_time.split(":")[0]);

    let totalPrice = 0;
    for (let h = startHour; h < endHour; h++) {
      if (h >= peakStart && h < peakEnd && pitch.peak_price_per_hour > 0) {
        totalPrice += pitch.peak_price_per_hour;
      } else {
        totalPrice += pitch.price_per_hour;
      }
    }

    const depositAmount = Math.round(totalPrice * 0.3);

    const booking = await Booking.create({
      user_id: req.user._id,
      pitch_id,
      facility_id: pitch.facility_id,
      booking_date: new Date(booking_date),
      start_time,
      end_time,
      total_price: totalPrice,
      deposit_amount: depositAmount,
      payment_method: payment_method || "CASH",
      note,
    });

    // Generate QR code
    const qrData = JSON.stringify({
      booking_id: booking._id,
      pitch: pitch.pitch_name,
      date: booking_date,
      time: `${start_time} - ${end_time}`,
    });
    const qrCode = await QRCode.toDataURL(qrData);
    booking.qr_code = qrCode;
    await booking.save();

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's bookings
// @route   GET /api/bookings/my
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user_id: req.user._id })
      .populate("pitch_id", "pitch_name price_per_hour")
      .populate("facility_id", "name address sport_type")
      .sort({ booking_date: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get bookings for facility owner
// @route   GET /api/bookings/facility/:facilityId
exports.getFacilityBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ facility_id: req.params.facilityId })
      .populate("user_id", "full_name phone email")
      .populate("pitch_id", "pitch_name")
      .sort({ booking_date: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all bookings for owner's facilities
// @route   GET /api/bookings/owner
exports.getOwnerBookings = async (req, res) => {
  try {
    const Facility = require("../models/Facility");
    const facilities = await Facility.find({ owner_id: req.user._id });
    const facilityIds = facilities.map((f) => f._id);

    const bookings = await Booking.find({ facility_id: { $in: facilityIds } })
      .populate("user_id", "full_name phone email")
      .populate("pitch_id", "pitch_name")
      .populate("facility_id", "name")
      .sort({ booking_date: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id/status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );
    if (!booking)
      return res.status(404).json({ message: "Không tìm thấy đơn đặt sân" });
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get available slots for a pitch on a date
// @route   GET /api/bookings/slots?pitch_id=xxx&date=yyyy-mm-dd
exports.getAvailableSlots = async (req, res) => {
  try {
    const { pitch_id, date } = req.query;
    if (!pitch_id || !date) {
      return res.status(400).json({ message: "Thiếu pitch_id hoặc date" });
    }

    const pitch = await Pitch.findById(pitch_id).populate(
      "facility_id",
      "open_time close_time",
    );
    if (!pitch) return res.status(404).json({ message: "Không tìm thấy sân" });

    const openHour = parseInt(pitch.facility_id.open_time.split(":")[0]);
    const closeHour = parseInt(pitch.facility_id.close_time.split(":")[0]);

    const bookedSlots = await Booking.find({
      pitch_id,
      booking_date: new Date(date),
      status: { $nin: ["CANCELLED"] },
    }).select("start_time end_time");

    const slots = [];
    for (let h = openHour; h < closeHour; h++) {
      const timeStr = `${h.toString().padStart(2, "0")}:00`;
      const endStr = `${(h + 1).toString().padStart(2, "0")}:00`;

      const isBooked = bookedSlots.some((b) => {
        const bStart = parseInt(b.start_time.split(":")[0]);
        const bEnd = parseInt(b.end_time.split(":")[0]);
        return h >= bStart && h < bEnd;
      });

      const peakStart = parseInt(pitch.peak_start_time.split(":")[0]);
      const peakEnd = parseInt(pitch.peak_end_time.split(":")[0]);
      const isPeak = h >= peakStart && h < peakEnd;

      slots.push({
        time: timeStr,
        end_time: endStr,
        available: !isBooked,
        price:
          isPeak && pitch.peak_price_per_hour > 0
            ? pitch.peak_price_per_hour
            : pitch.price_per_hour,
        is_peak: isPeak,
      });
    }

    res.json(slots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
