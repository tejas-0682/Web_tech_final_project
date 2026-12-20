const router = require("express").Router();
const controller = require("../controllers/inquiryController");
const { protect } = require("../middleware/authMiddleware");
router.use(protect);
router.get("/", controller.mine);
router.post("/", controller.create);
router.patch("/:id/status", controller.updateStatus);
module.exports = router;
