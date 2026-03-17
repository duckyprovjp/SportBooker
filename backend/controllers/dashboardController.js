const Booking = require("../models/Booking");
const Facility = require("../models/Facility");

// @desc    Get dashboard stats for owner
// @route   GET /api/dashboard/stats
exports.getStats = async (req, res) => {
  try {
    const facilities = await Facility.find({ owner_id: req.user._id });
    const facilityIds = facilities.map((f) => f._id);

    // Total bookings
    const totalBookings = await Booking.countDocuments({
      facility_id: { $in: facilityIds },
    });
    const pendingBookings = await Booking.countDocuments({
      facility_id: { $in: facilityIds },
      status: "PENDING",
    });
    const completedBookings = await Booking.countDocuments({
      facility_id: { $in: facilityIds },
      status: "COMPLETED",
    });

    // Revenue
    const revenueResult = await Booking.aggregate([
      {
        $match: {
          facility_id: { $in: facilityIds },
          status: { $in: ["PAID", "COMPLETED"] },
        },
      },
      { $group: { _id: null, total: { $sum: "$total_price" } } },
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Revenue by day (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const revenueByDay = await Booking.aggregate([
      {
        $match: {
          facility_id: { $in: facilityIds },
          status: { $in: ["PAID", "COMPLETED"] },
          booking_date: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$booking_date" } },
          revenue: { $sum: "$total_price" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Peak hours analysis
    const peakHours = await Booking.aggregate([
      {
        $match: {
          facility_id: { $in: facilityIds },
          status: { $nin: ["CANCELLED"] },
        },
      },
      {
        $group: {
          _id: "$start_time",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Revenue by month
    const revenueByMonth = await Booking.aggregate([
      {
        $match: {
          facility_id: { $in: facilityIds },
          status: { $in: ["PAID", "COMPLETED"] },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$booking_date" } },
          revenue: { $sum: "$total_price" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      totalBookings,
      pendingBookings,
      completedBookings,
      totalRevenue,
      totalFacilities: facilities.length,
      revenueByDay,
      revenueByMonth,
      peakHours,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
