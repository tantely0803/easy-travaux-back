const express = require("express");
require("dotenv-extended").load({
  errorOnMissing: true,
  includeProcessEnv: true,
  assignToProcessEnv: true,
});
const connectDB = require("./config/db");
const runner = require("child_process");
const config = require("config");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./models/Users");
const { validationResult } = require("express-validator");

// Connect Database

connectDB();

const app = express();

// Init Middleware
app.use(express.json());

//Define Routes

app.use("/api/auth", require("./routes/auth"));
app.use("/api/bien", require("./routes/bien"));

app.get("/api/bien/login/:email/:password", async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.params;

  let user = await User.findOne({ email });

  if (!user) {
    const phpScriptPath = "./script.php";
    const argsString = "value1,value2,value3";

    runner.exec(
      "php " + phpScriptPath + " " + [email, password],
      async function (err, phpResponse, stderr) {
        if (err) console.log(err); /* log error */
        console.log(phpResponse);

        const check = phpResponse.toString();

        if (phpResponse != false) {
          const name = email;
          const phone = "";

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
            (err, token) => {
              console.log(",,,,,,,,,,,,,,,,,,,");
              if (err) throw err;
              res.json({ token, user });
              console.log(token);
              console.log(",,,,,,,,,,,,,,,,,,,");
            }
          );
        } else {
          return res.status(400).json({
            errors: [
              { msg: "Les informations d'identification sont invalides" },
            ],
          });
        }
      }
    );
  } else {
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
  }
});

app.get("/", (req, res) => res.json({ msg: "Welcome to Easy travaux....." }));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
