const nodemailer = require("nodemailer");
const sendGridMail = require("@sendgrid/mail");

sendGridMail.setApiKey(process.env.SENDGRID_API_KEY);
const sendEmail = (options) => {
  sendGridMail.setApiKey(process.env.SENDGRID_API_KEY);
  const mailOptions = {
    from: {
      from: "MERN test email",
      email: "supportback@flow-corporation.space",
    },
    to: options.to,
    // Send multiple emails
    // to: ['email1@gmail.com', 'email@gmail.com'],
    subject: options.subject,
    html: options.text,
  };

  sendGridMail
    .send(mailOptions)
    .then((response) => console.log("Email form SendGrid sent ..."))
    .catch((error) => console.log("SendGrid " + error.message));

  /*const transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE,
        auth: {
            user: process.env.EMAIL_USERNAME,
            pass: process.env.EMAIL_PASSWORD
        }
    })

    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: options.to,
        subject: options.subject,
        html: options.text
    }

    transporter.sendMail(mailOptions, function (err, info) {
        if (err) {
            console.log(err);
        } else {
            console.log(info);
        }
    })*/
};

module.exports = sendEmail;
