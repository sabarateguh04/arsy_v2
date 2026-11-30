const nodemailer = require("nodemailer");

function smtpConfig() {
  const host = String(process.env.SMTP_HOST || "").trim();
  const user = String(process.env.SMTP_USER || "").trim();
  const pass = String(process.env.SMTP_PASS || "");
  const port = Number(process.env.SMTP_PORT || 587);
  if (!host || !user || !pass) return null;
  return {
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  };
}

function mailEnabled() {
  return !!smtpConfig();
}

function fromAddress() {
  return String(process.env.SMTP_FROM || process.env.SMTP_USER || "").trim();
}

function transporter() {
  const conf = smtpConfig();
  if (!conf) throw new Error("SMTP belum disetel.");
  return nodemailer.createTransport(conf);
}

async function sendResetCode(to, code) {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;color:#0b1f4a">
      <p style="font-size:14px">Kode verifikasi ARSY Anda:</p>
      <p style="font-size:28px;font-weight:700;letter-spacing:6px;margin:12px 0">${code}</p>
      <p style="font-size:13px;color:#475569">Berlaku 15 menit. Jika Anda tidak meminta reset kata sandi, abaikan email ini.</p>
    </div>`;
  await transporter().sendMail({
    from: fromAddress(),
    to,
    subject: "Kode verifikasi ARSY",
    text: "Kode verifikasi ARSY Anda: " + code + "\nBerlaku 15 menit. Jika Anda tidak meminta reset kata sandi, abaikan email ini.",
    html
  });
}

module.exports = { mailEnabled, sendResetCode };
