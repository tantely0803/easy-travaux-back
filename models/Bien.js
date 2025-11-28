const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
//require('mongoose-double')(mongoose);

var SchemaTypes = mongoose.Schema.Types;

const BienSchema = new mongoose.Schema(
  {
    uid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      // required: true
    },
    title: { type: String },
    surface: { type: Number, default: 0 },
    status: { type: String, default: "" },
    typeBien: { type: String, default: "" },
    nbrsdb: { type: Number, default: 1 },

    value: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = Bien = mongoose.model("Bien", BienSchema);
