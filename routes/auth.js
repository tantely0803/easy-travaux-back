const express = require("express");
const { check } = require("express-validator");
const {
  register,
  login,
  loaduser,
  checkEmail,
  checkCode,
  updatePassword,
} = require("../controller/auth.js");
const auth = require("../middleware/auth");

const router = express.Router();

router.route("/loaduser").get(auth, loaduser);
router.route("/register").post(register);
router.route("/login").post(login);
router.route("/checkEmail/:email").get(checkEmail);
router.route("/checkCode/:email/:code").get(checkCode);
router.route("/updatePassword/:email/:password").get(updatePassword);

module.exports = router;
