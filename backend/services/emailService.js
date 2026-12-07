// Kirim email lewat API Brevo (HTTPS), bukan SMTP Gmail yang diblokir Railway
async function sendEmail(toEmail, subject, html) {
  // fetch = cara Node memanggil alamat web, seperti Postman tapi dari kode
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY, // kunci dari Brevo (ada di Railway)
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "Edu Course", email: process.env.EMAIL_USER },
      to: [{ email: toEmail }],
      subject,
      htmlContent: html,
    }),
  });

  // kalau Brevo menolak, lempar error supaya muncul di logs Railway
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Brevo ${res.status}: ${detail}`);
  }
}

async function sendVerificationEmail(toEmail, token) {
  const link = `${process.env.BACKEND_URL || "http://localhost:3000"}/verify-email?token=${token}`;

  await sendEmail(
    toEmail,
    "Verifikasi Email Edu Course",
    `
      <h3>Halo!</h3>
      <p>Terima kasih sudah mendaftar di Edu Course.</p>
      <p>Klik link di bawah ini untuk memverifikasi email kamu:</p>
      <a href="${link}">${link}</a>
    `,
  );
}

async function sendResetEmail(toEmail, token) {
  const link = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password?token=${token}`;

  await sendEmail(
    toEmail,
    "Reset Password Edu Course",
    `
      <h3>Halo!</h3>
      <p>Kami menerima permintaan reset password untuk akun kamu.</p>
      <p>Klik link di bawah ini untuk membuat password baru (berlaku 1 jam):</p>
      <a href="${link}">${link}</a>
      <p>Kode reset kamu: <b>${token}</b></p>
      <p>Kalau kamu tidak meminta reset password, abaikan email ini.</p>
    `,
  );
}

module.exports = { sendVerificationEmail, sendResetEmail };
