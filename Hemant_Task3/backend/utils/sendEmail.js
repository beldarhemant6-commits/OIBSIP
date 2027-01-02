// const nodemailer = require("nodemailer");

// // Gmail se mail bhejne ka helper (object aur positional dono args support karta hai)
// async function sendEmail(toOrOptions, subject, html = "", text = "") {
//   const isObject =
//     toOrOptions && typeof toOrOptions === "object" && !Array.isArray(toOrOptions);

//   const to = isObject ? toOrOptions.to : toOrOptions;
//   const mailSubject = isObject ? toOrOptions.subject : subject;
//   const mailHtml = isObject ? toOrOptions.html || "" : html || "";
//   const mailText = isObject ? toOrOptions.text || "" : text || "";

//   const user = (process.env.EMAIL_USER || process.env.SMTP_USER)?.trim();
//   const pass = (process.env.EMAIL_PASS || process.env.SMTP_PASS)?.replace(
//     /\s+/g,
//     ""
//   );

//   if (!user || !pass) {
//     throw new Error("EMAIL_USER ya EMAIL_PASS .env mein set nahi hai.");
//   }

//   if (!to) {
//     throw new Error("Recipient email (to) missing hai.");
//   }

//   const transporter = nodemailer.createTransport({
//     service: "gmail",
//     auth: { user, pass },
//   });

//   try {
//     await transporter.sendMail({
//       from: `"SliceCraft Pizza" <${user}>`,
//       to,
//       subject: mailSubject,
//       html: mailHtml,
//       text:
//         mailText ||
//         mailHtml
//           .replace(/<[^>]*>/g, " ")
//           .replace(/\s+/g, " ")
//           .trim(),
//     });
//   } catch (err) {
//     console.error("SMTP SEND ERROR:", {
//       code: err.code,
//       responseCode: err.responseCode,
//       message: err.message,
//     });
//     throw err;
//   }
// }

// module.exports = sendEmail;

const nodemailer = require("nodemailer");

const user = (process.env.EMAIL_USER || process.env.SMTP_USER)?.trim();
const pass = (process.env.EMAIL_PASS || process.env.SMTP_PASS)?.replace(
  /\s+/g,
  ""
);

if (!user || !pass) {
  throw new Error("EMAIL_USER/EMAIL_PASS not set in .env");
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user, pass },
  pool: true,
  maxConnections: 5,
  maxMessages: 100
});

// Gmail se mail bhejne ka helper (object aur positional dono args support karta hai)
async function sendEmail(toOrOptions, subject, html = "", text = "") {
  const isObject =
    toOrOptions && typeof toOrOptions === "object" && !Array.isArray(toOrOptions);

  const to = isObject ? toOrOptions.to : toOrOptions;
  const mailSubject = isObject ? toOrOptions.subject : subject;
  const mailHtml = isObject ? toOrOptions.html || "" : html || "";
  const mailText = isObject ? toOrOptions.text || "" : text || "";

  if (!to) {
    throw new Error("Recipient email (to) missing hai.");
  }

  try {
    await transporter.sendMail({
      from: `"SliceCraft Pizza" <${user}>`,
      to,
      subject: mailSubject,
      html: mailHtml,
      text:
        mailText ||
        mailHtml
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim(),
    });
  } catch (err) {
    console.error("SMTP SEND ERROR:", {
      code: err.code,
      responseCode: err.responseCode,
      message: err.message,
    });
    throw err;
  }
}

module.exports = sendEmail;