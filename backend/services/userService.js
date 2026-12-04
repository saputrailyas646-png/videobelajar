const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const { Op } = require("sequelize");
const User = require("../models/User");
const { sendVerificationEmail, sendResetEmail } = require("./emailService");

async function registerUser({ fullname, username, password, email }) {
  const passwordHash = await bcrypt.hash(password, 10);

  // bikin kode acak unik untuk verifikasi email
  const verificationToken = uuidv4();

  const user = await User.create({
    fullName: fullname,
    username: username,
    email: email,
    passwordHash: passwordHash,
    token: verificationToken,
  });

  // kirim email verifikasi (kalau gagal, register tetap berhasil)
  try {
    await sendVerificationEmail(email, verificationToken);
  } catch (error) {
    console.log("Gagal kirim email:", error.message);
  }

  return user;
}

async function loginUser({ email, password }) {
  const user = await User.findOne({ where: { email: email } });
  if (!user) {
    return null;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return null;
  }
  // kalau token masih ada isinya, berarti email belum diverifikasi
  if (user.token !== null) {
    return "NOT_VERIFIED";
  }
  
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, fullName: user.fullName },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );

  return token;
}

async function verifyEmail(token) {
  // cari user yang punya token ini
  const user = await User.findOne({ where: { token: token } });
  if (!user) {
    return null;
  }

  // token dikosongkan supaya tidak bisa dipakai dua kali
  user.token = null;
  await user.save();

  return user;
}

async function requestPasswordReset(email) {
  const user = await User.findOne({ where: { email: email } });

  // kalau email tidak terdaftar, diam saja (jangan beri tahu penyerang)
  if (!user) {
    return;
  }

  // kode acak + batas waktu 1 jam dari sekarang
  user.resetToken = uuidv4();
  user.resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();

  try {
    await sendResetEmail(user.email, user.resetToken);
  } catch (error) {
    console.log("Gagal kirim email reset:", error.message);
  }
}

async function resetPassword(token, newPassword) {
  // cari user dengan kode ini yang BELUM kedaluwarsa
  const user = await User.findOne({
    where: {
      resetToken: token,
      resetTokenExpires: { [Op.gt]: new Date() },
    },
  });

  if (!user) {
    return null;
  }

  // simpan password baru dalam bentuk terenkripsi, lalu hapus kodenya
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  user.resetToken = null;
  user.resetTokenExpires = null;
  await user.save();

  return user;
}

module.exports = {
  registerUser,
  loginUser,
  verifyEmail,
  requestPasswordReset,
  resetPassword,
};