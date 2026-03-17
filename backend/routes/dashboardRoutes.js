const express = require("express");
const router = express.Router();
const { getStats } = require("../controllers/dashboardController");
const { auth, authorize } = require("../middleware/auth");

router.get("/stats", auth, authorize("OWNER", "ADMIN"), getStats);

module.exports = router;
