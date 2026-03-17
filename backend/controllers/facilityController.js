const Facility = require("../models/Facility");

// @desc    Get all facilities (with filters)
// @route   GET /api/facilities
exports.getFacilities = async (req, res) => {
  try {
    const { sport_type, search, sort_by } = req.query;
    let query = {};

    if (sport_type) query.sport_type = sport_type;
    if (search) query.name = { $regex: search, $options: "i" };

    let sortOption = { createdAt: -1 };
    if (sort_by === "rating") sortOption = { rating: -1 };
    if (sort_by === "name") sortOption = { name: 1 };

    const facilities = await Facility.find(query)
      .populate("owner_id", "full_name phone")
      .sort(sortOption);

    res.json(facilities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get facility by ID
// @route   GET /api/facilities/:id
exports.getFacilityById = async (req, res) => {
  try {
    const facility = await Facility.findById(req.params.id).populate(
      "owner_id",
      "full_name phone email",
    );
    if (!facility)
      return res.status(404).json({ message: "Không tìm thấy sân" });
    res.json(facility);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create facility
// @route   POST /api/facilities
exports.createFacility = async (req, res) => {
  try {
    const facility = await Facility.create({
      ...req.body,
      owner_id: req.user._id,
    });
    res.status(201).json(facility);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update facility
// @route   PUT /api/facilities/:id
exports.updateFacility = async (req, res) => {
  try {
    const facility = await Facility.findById(req.params.id);
    if (!facility)
      return res.status(404).json({ message: "Không tìm thấy sân" });

    if (
      facility.owner_id.toString() !== req.user._id.toString() &&
      req.user.role !== "ADMIN"
    ) {
      return res.status(403).json({ message: "Không có quyền" });
    }

    const updated = await Facility.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete facility
// @route   DELETE /api/facilities/:id
exports.deleteFacility = async (req, res) => {
  try {
    const facility = await Facility.findById(req.params.id);
    if (!facility)
      return res.status(404).json({ message: "Không tìm thấy sân" });

    if (
      facility.owner_id.toString() !== req.user._id.toString() &&
      req.user.role !== "ADMIN"
    ) {
      return res.status(403).json({ message: "Không có quyền" });
    }

    await facility.deleteOne();
    res.json({ message: "Đã xóa sân thành công" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get facilities by owner
// @route   GET /api/facilities/owner/me
exports.getMyFacilities = async (req, res) => {
  try {
    const facilities = await Facility.find({ owner_id: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(facilities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
