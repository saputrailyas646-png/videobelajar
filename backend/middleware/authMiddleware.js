const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Autentikasi gagal" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Autentikasi gagal" });
  }
}

function isAdmin(req, res, next) {
  // req.user diisi oleh verifyToken, jadi isAdmin harus dipasang SETELAH verifyToken
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Akses ditolak, hanya admin" });
  }
  next();
}

module.exports = { verifyToken, isAdmin };
