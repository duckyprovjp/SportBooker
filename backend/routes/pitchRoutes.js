const express = require("express");
const router = express.Router();
const {
  getPitches,
  getPitchById,
  createPitch,
  updatePitch,
  deletePitch,
} = require("../controllers/pitchController");
const { auth, authorize } = require("../middleware/auth");

router.get("/", getPitches);
router.get("/:id", getPitchById);
router.post("/", auth, authorize("OWNER", "ADMIN"), createPitch);
router.put("/:id", auth, authorize("OWNER", "ADMIN"), updatePitch);
router.delete("/:id", auth, authorize("OWNER", "ADMIN"), deletePitch);

module.exports = router;
