const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
    },
    email: {
      type: String,
    },
    phone: {
      type: Number,
    },
    password: {
      type: String,
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  { timestamps: true }
);

UserSchema.pre("save", function (next) {
  let now = Date.now();
  this.updatedAt = now;
  console.log(this.createdAt);
  // Set a value for createdAt only if it is null
  if (!this.createdAt) {
    this.createdAt = now;
  }
  // Call the next function in the pre-save chain
  next();
});

module.exports = User = mongoose.model("Users", UserSchema);
