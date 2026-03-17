const express = require("express");
const router = express.Router();
const {
  getMatchRequests,
  createMatchRequest,
  updateMatchRequest,
  deleteMatchRequest,
} = require("../controllers/matchRequestController");
const { auth } = require("../middleware/auth");

router.get("/", getMatchRequests);
router.post("/", auth, createMatchRequest);
router.put("/:id", auth, updateMatchRequest);
router.delete("/:id", auth, deleteMatchRequest);

module.exports = router;
