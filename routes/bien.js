const express = require("express");
const {
  createBien,
  getBien,
  getAllBien,
  updateBien,
} = require("../controller/bien.js");

const auth = require("../middleware/auth");

const router = express.Router();

router.route("/createBien").post(auth, createBien);
router.route("/getBien/:id").get(auth, getBien);
router.route("/getAllBien").get(auth, getAllBien);
router.route("/updateBien").put(auth, updateBien);

module.exports = router;
