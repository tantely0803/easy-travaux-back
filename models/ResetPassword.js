const mongoose = require("mongoose");

const ResetPasswordSchema = mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
  },
  status: {
    type: Number,
    default: 0,
  },
  resetPasswordToken: {
    type: String,
  },
  expire: {
    type: Date,
  },
});

module.exports = mongoose.model("resetpassword", ResetPasswordSchema);
