const express = require("express");
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getFacilityBookings,
  getOwnerBookings,
  updateBookingStatus,
  getAvailableSlots,
} = require("../controllers/bookingController");
const { auth, authorize } = require("../middleware/auth");

router.get("/slots", getAvailableSlots);
router.get("/my", auth, getMyBookings);
router.get("/owner", auth, authorize("OWNER", "ADMIN"), getOwnerBookings);
router.get("/facility/:facilityId", auth, getFacilityBookings);
router.post("/", auth, createBooking);
router.put("/:id/status", auth, updateBookingStatus);

module.exports = router;
