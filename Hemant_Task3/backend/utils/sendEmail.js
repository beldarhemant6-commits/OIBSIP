
const nodemailer = require("nodemailer");

let cachedTransporter = null;
let cachedUser = "";

function getTransporter() {
  const user = (process.env.EMAIL_USER || process.env.SMTP_USER)?.trim();
  const pass = (process.env.EMAIL_PASS || process.env.SMTP_PASS)?.replace(
    /\s+/g,
    ""
  );

  if (!user || !pass) {
    throw new Error("EMAIL_USER/EMAIL_PASS not set in .env");
  }

  if (!cachedTransporter || cachedUser !== user) {
    cachedUser = user;
    cachedTransporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }

  return { transporter: cachedTransporter, user };
}

// Gmail se mail bhejne ka helper (object aur positional dono args support karta hai)
async function sendEmail(toOrOptions, subject, html = "", text = "") {
  const { transporter, user } = getTransporter();

  const isObject =
    toOrOptions &&
    typeof toOrOptions === "object" &&
    !Array.isArray(toOrOptions);

  const to = isObject ? toOrOptions.to : toOrOptions;
  const mailSubject = (isObject ? toOrOptions.subject : subject) || "";
  const mailHtml = String((isObject ? toOrOptions.html : html) || "");
  const mailText = String((isObject ? toOrOptions.text : text) || "");

  if (!to || (typeof to === "string" && !to.trim())) {
    throw new Error("Recipient email (to) missing hai.");
  }

  const fallbackText = mailHtml
    .replace(
      /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
      (_, href, label) =>
        label.trim() === href ? href : `${label.trim()} (${href})`
    )
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  try {
    return await transporter.sendMail({
      from: `"SliceCraft Pizza" <${user}>`,
      to,
      subject: mailSubject,
      html: mailHtml,
      text: mailText || fallbackText,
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