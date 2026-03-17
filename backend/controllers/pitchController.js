const Pitch = require("../models/Pitch");

// @desc    Get pitches by facility
// @route   GET /api/pitches?facility_id=xxx
exports.getPitches = async (req, res) => {
  try {
    const { facility_id } = req.query;
    let query = {};
    if (facility_id) query.facility_id = facility_id;

    const pitches = await Pitch.find(query).populate(
      "facility_id",
      "name sport_type",
    );
    res.json(pitches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get pitch by ID
// @route   GET /api/pitches/:id
exports.getPitchById = async (req, res) => {
  try {
    const pitch = await Pitch.findById(req.params.id).populate("facility_id");
    if (!pitch) return res.status(404).json({ message: "Không tìm thấy sân" });
    res.json(pitch);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create pitch
// @route   POST /api/pitches
exports.createPitch = async (req, res) => {
  try {
    const pitch = await Pitch.create(req.body);
    res.status(201).json(pitch);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update pitch
// @route   PUT /api/pitches/:id
exports.updatePitch = async (req, res) => {
  try {
    const pitch = await Pitch.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!pitch) return res.status(404).json({ message: "Không tìm thấy sân" });
    res.json(pitch);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete pitch
// @route   DELETE /api/pitches/:id
exports.deletePitch = async (req, res) => {
  try {
    const pitch = await Pitch.findById(req.params.id);
    if (!pitch) return res.status(404).json({ message: "Không tìm thấy sân" });
    await pitch.deleteOne();
    res.json({ message: "Đã xóa sân thành công" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
