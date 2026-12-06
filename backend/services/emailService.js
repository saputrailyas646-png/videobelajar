const nodemailer = require("nodemailer");

// "transporter" = petugas pengantar email, login pakai akun Gmail dari .env
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendVerificationEmail(toEmail, token) {
  // link yang akan diklik user, berisi token di ujungnya
  const link = `${process.env.BACKEND_URL || "http://localhost:3000"}/verify-email?token=${token}`;

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: toEmail,
    subject: "Verifikasi Email Edu Course",
    html: `
      <h3>Halo!</h3>
      <p>Terima kasih sudah mendaftar di Edu Course.</p>
      <p>Klik link di bawah ini untuk memverifikasi email kamu:</p>
      <a href="${link}">${link}</a>
    `,
  });
}

async function sendResetEmail(toEmail, token) {
  // nanti link ini mengarah ke halaman reset di front end (React)
  const link = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password?token=${token}`;
  
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: toEmail,
    subject: "Reset Password Edu Course",
    html: `
      <h3>Halo!</h3>
      <p>Kami menerima permintaan reset password untuk akun kamu.</p>
      <p>Klik link di bawah ini untuk membuat password baru (berlaku 1 jam):</p>
      <a href="${link}">${link}</a>
      <p>Kode reset kamu: <b>${token}</b></p>
      <p>Kalau kamu tidak meminta reset password, abaikan email ini.</p>
    `,
  });
}

module.exports = { sendVerificationEmail, sendResetEmail };
