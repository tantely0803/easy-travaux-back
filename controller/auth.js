const crypto = require("crypto");
const ErrorResponse = require("../utils/errorResponse");
const User = require("../models/Users");
const sendEmail = require("../utils/sendEmail");
const { validationResult } = require("express-validator");
const config = require("config");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const runner = require("child_process");
const ResetPassword = require("../models/ResetPassword");
const axios = require("axios");

// @route   GET api/auth
// @desc    Test route
// @access  Public
exports.loaduser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    console.log(user);
    res.json(user);
  } catch (err) {
    console.error(err);
  }
};

// @route    POST api/auth
// @desc     Register user & get token
// @access   Public
exports.register = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, password, phone } = req.body;

  // console.log(req.body)

  try {
    let user = await User.findOne({ email });
    if (user) {
      return res
        .status(400)
        .json({ errors: [{ msg: "L'utilisateur existe déjà !" }] });
    }

    user = new User({
      name,
      email,
      password,
      phone,
    });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    console.log("****************");
    // console.log(user)
    console.log("****************");
    await user.save();
    console.log("---------------------");

    const payload = {
      user: {
        id: user.id,
      },
    };
    console.log("-----------------------------");
    jwt.sign(
      payload,
      config.get("jwtSecret"),
      { expiresIn: 360000 },
      async (err, token) => {
        console.log(",,,,,,,,,,,,,,,,,,,");
        if (err) throw err;

        const config = {
          headers: {
            "Content-Type": "application/json",
            "Api-Token": process.env.API_TOKEN,
          },
        };

        const contact = {
          email: user.email,
          firstName: user.name,
          phone: user.phone,
        };

        const body1 = JSON.stringify({ contact });

        const data = await axios.post(
          "https://millionnaire-visionnaire.api-us1.com/api/3/contacts",
          body1,
          config
        );

        const contactList = {
          list: 188,
          contact: Number(data.data.contact.id),
          status: 1,
        };

        const body2 = JSON.stringify({ contactList });

        await axios.post(
          "https://millionnaire-visionnaire.api-us1.com/api/3/contactLists",
          body2,
          config
        );

        //  add to tag

        const contactTag = {
          tag: "471",
          contact: String(data.data.contact.id),
        };

        const body3 = JSON.stringify({ contactTag });

        await axios.post(
          "https://millionnaire-visionnaire.api-us1.com/api/3/contactTags",
          body3,
          config
        );

        res.json({ token, user });
        console.log(token);
        console.log(",,,,,,,,,,,,,,,,,,,");
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

// @route    POST api/auth
// @desc     Authenticate user & get token
// @access   Public
exports.login = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    let user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        errors: [{ msg: "Les informations d'identification sont invalides" }],
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        errors: [{ msg: "Les informations d'identification sont invalides" }],
      });
    }

    const payload = {
      user: {
        id: user.id,
      },
    };

    jwt.sign(
      payload,
      config.get("jwtSecret"),
      { expiresIn: 360000 },
      (err, token) => {
        if (err) throw err;
        res.json({ token, user });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

exports.checkEmail = async (req, res, next) => {
  const crypto = require("crypto");
  const moment = require("moment");
  const sendEmail = require("../utils/sendEmail");

  User.findOne({
    email: req.params.email,
  }).then(function (user) {
    if (!user) {
      res.json({ success: false });
      // return res.status(400).json({ errors: errors.array() })
    }
    ResetPassword.findOne({
      userId: user.id,
    }).then(async function (resetPassword) {
      if (resetPassword) {
        await ResetPassword.findOneAndRemove({ _id: resetPassword.id });

        console.log("deleted");
      }

      token = crypto.randomBytes(4).toString("hex");
      const salt = await bcrypt.genSalt(10);
      ResetPassword.create({
        userId: user.id,
        resetPasswordToken: token,
        //resetPasswordToken: await bcrypt.hash(token, salt),
        expire: moment.utc().add(config.tokenExpiry, "seconds"),
      }).then(async function (item) {
        if (!item) {
          return res
            .status(400)
            .json({ error: "Oops problem in creating new password record" });
        }

        await sendEmail({
          to: req.params.email,
          subject: "Easy Travaux",
          text: `<p> Bonjour ${user.name}</p><p> Pour changer votre mot de passe Easy Travaux, copier le code d'activation ci-contre: ${token}</p><p>L'équipe Easy Travaux</p>`,
        });

        res.json({ success: true });
      });
    });

    res.json({ success: true });
  });
};

exports.checkCode = async (req, res, next) => {
  User.findOne({
    email: req.params.email,
  }).then(function (user) {
    if (!user) {
      return res
        .status(400)
        .json({ error: "Aucun utilisateur trouvé avec cette adresse e-mail." });
    }
    ResetPassword.findOne({
      userId: user.id,
    }).then(async function (resetPassword) {
      const salt = await bcrypt.genSalt(10);

      console.log(req.params.code);
      console.log(resetPassword.resetPasswordToken);

      if (req.params.code === resetPassword.resetPasswordToken) {
        res.json({ success: true });
      } else {
        res.json({ success: false });
      }
    });
  });
};

exports.updatePassword = async (req, res, next) => {
  User.findOne({
    email: req.params.email,
  }).then(function (user) {
    if (!user) {
      return res
        .status(400)
        .json({ error: "Aucun utilisateur trouvé avec cette adresse e-mail." });
    }
    ResetPassword.findOne({
      userId: user.id,
    }).then(async function (resetPassword) {
      const salt = await bcrypt.genSalt(10);

      console.log(req.params.code);
      console.log(resetPassword.resetPasswordToken);

      user
        .update({
          password: await bcrypt.hash(req.params.password, salt),
        })
        .then(() => {
          resetPassword
            .update({
              status: 1,
            })
            .then(async (msg) => {
              if (!msg) throw err;
              else {
                await sendEmail({
                  to: req.params.email,
                  subject: "Easy travaux",
                  text: `<p> Bonjour ${user.name}</p>Votre nouveau mot de passe Easy Travaux a bien été pris en compte<p>L'équipe Easy Travaux</p>`,
                });

                res.json({ success: true });
              }
            });
        });
    });
  });
};
