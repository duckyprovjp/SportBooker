const MatchRequest = require("../models/MatchRequest");

// @desc    Get all match requests
// @route   GET /api/match-requests
exports.getMatchRequests = async (req, res) => {
  try {
    const { sport_type, type, status } = req.query;
    let query = {};
    if (sport_type) query.sport_type = sport_type;
    if (type) query.type = type;
    if (status) query.status = status;
    else query.status = "OPEN";

    const requests = await MatchRequest.find(query)
      .populate("user_id", "full_name avatar_url phone")
      .populate("facility_id", "name address sport_type")
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create match request
// @route   POST /api/match-requests
exports.createMatchRequest = async (req, res) => {
  try {
    const matchRequest = await MatchRequest.create({
      ...req.body,
      user_id: req.user._id,
    });
    const populated = await matchRequest.populate(
      "user_id",
      "full_name avatar_url",
    );
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update match request
// @route   PUT /api/match-requests/:id
exports.updateMatchRequest = async (req, res) => {
  try {
    const request = await MatchRequest.findById(req.params.id);
    if (!request)
      return res.status(404).json({ message: "Không tìm thấy bài đăng" });

    if (request.user_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Không có quyền" });
    }

    const updated = await MatchRequest.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete match request
// @route   DELETE /api/match-requests/:id
exports.deleteMatchRequest = async (req, res) => {
  try {
    const request = await MatchRequest.findById(req.params.id);
    if (!request)
      return res.status(404).json({ message: "Không tìm thấy bài đăng" });
    await request.deleteOne();
    res.json({ message: "Đã xóa bài đăng" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
