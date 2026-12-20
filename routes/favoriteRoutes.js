const router = require("express").Router();
const controller = require("../controllers/favoriteController");
const { protect } = require("../middleware/authMiddleware");
router.use(protect);
router.get("/", controller.list);
router.post("/:propertyId", controller.add);
router.delete("/:propertyId", controller.remove);
module.exports = router;
