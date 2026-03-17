const express = require("express");
const router = express.Router();
const {
  getFacilities,
  getFacilityById,
  createFacility,
  updateFacility,
  deleteFacility,
  getMyFacilities,
} = require("../controllers/facilityController");
const { auth, authorize } = require("../middleware/auth");

router.get("/", getFacilities);
router.get("/owner/me", auth, authorize("OWNER", "ADMIN"), getMyFacilities);
router.get("/:id", getFacilityById);
router.post("/", auth, authorize("OWNER", "ADMIN"), createFacility);
router.put("/:id", auth, authorize("OWNER", "ADMIN"), updateFacility);
router.delete("/:id", auth, authorize("OWNER", "ADMIN"), deleteFacility);

module.exports = router;
