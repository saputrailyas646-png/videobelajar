const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const User = require("../models/User");
const { sendVerificationEmail } = require("./emailService");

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
    { id: user.id, email: user.email, role: user.role },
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

module.exports = { registerUser, loginUser, verifyEmail };
