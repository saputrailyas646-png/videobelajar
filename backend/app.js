const { replaceCurriculum } = require("./services/curriculumService");
const express = require("express");
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require("./services/courseService");
const { addReview, getReviewSummary } = require("./services/reviewService");
const {
  snapshot,
  recordHistory,
  getHistories,
  undoHistory,
} = require("./services/historyService");
const {
  registerUser,
  loginUser,
  verifyEmail,
  requestPasswordReset,
  resetPassword,
} = require("./services/userService");
const upload = require("./services/uploadService");
const { verifyToken, isAdmin } = require("./middleware/authMiddleware");
const rateLimit = require("express-rate-limit");
const cors = require("cors");
const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 3000;
// izinkan front end (laptop dan Vercel) mengakses server ini
const allowedOrigins = [
  "http://localhost:5173",
  "https://videobelajar.vercel.app",
];
app.use(cors({ origin: allowedOrigins }));

// supaya server bisa membaca data JSON yang dikirim
app.use(express.json());

// GET /course -> lihat semua kursus (terbuka untuk umum, bisa topic, sortBy, search)
app.get("/course", async (req, res) => {
  const { topic, sortBy, search } = req.query;
  const courses = await getAllCourses({ topic, sortBy, search });
  res.json(courses);
});

// GET /course/:id -> lihat satu kursus
app.get("/course/:id", async (req, res) => {
  const course = await getCourseById(req.params.id);
  if (!course) {
    return res.status(404).json({ message: "Kursus tidak ditemukan" });
  }
  res.json(course);
});

// POST /course -> tambah kursus baru
app.post("/course", verifyToken, isAdmin, async (req, res) => {
  const course = await createCourse(req.body);
  await recordHistory({
    courseId: course.id,
    userId: req.user.id,
    action: "create",
    after: snapshot(course),
  });
  res.status(201).json(course);
});

// PATCH /course/:id -> ubah kursus
app.patch("/course/:id", verifyToken, isAdmin, async (req, res) => {
  const before = snapshot(await getCourseById(req.params.id));
  const course = await updateCourse(req.params.id, req.body);
  if (!course) {
    return res.status(404).json({ message: "Kursus tidak ditemukan" });
  }
  await recordHistory({
    courseId: course.id,
    userId: req.user.id,
    action: "update",
    before,
    after: snapshot(course),
  });
  res.json(course);
});

// DELETE /course/:id -> hapus kursus
app.delete("/course/:id", verifyToken, isAdmin, async (req, res) => {
  const course = await deleteCourse(req.params.id);
  if (!course) {
    return res.status(404).json({ message: "Kursus tidak ditemukan" });
  }
  await recordHistory({
    courseId: course.id,
    userId: req.user.id,
    action: "delete",
    before: snapshot(course),
  });
  res.json({ message: "Kursus berhasil dihapus", course });
});
// PUT /course/:id/curriculum -> ganti seluruh modul, materi, dan quiz satu kursus (hanya admin)
app.put("/course/:id/curriculum", verifyToken, isAdmin, async (req, res) => {
  const course = await getCourseById(req.params.id);
  if (!course) {
    return res.status(404).json({ message: "Kursus tidak ditemukan" });
  }
  if (!Array.isArray(req.body.modules)) {
    return res.status(400).json({ message: "Data modul tidak valid" });
  }
  try {
    await replaceCurriculum(course.id, req.body.modules);
  } catch (err) {
    return res
      .status(err.status || 500)
      .json({
        message: err.status ? err.message : "Gagal menyimpan kurikulum",
      });
  }
  res.json(await getCourseById(course.id));
});
// GET /history -> daftar riwayat perubahan kursus (hanya admin)
app.get("/history", verifyToken, isAdmin, async (req, res) => {
  const histories = await getHistories();
  res.json(histories);
});

// POST /history/:id/undo -> batalkan satu perubahan (hanya admin)
app.post("/history/:id/undo", verifyToken, isAdmin, async (req, res) => {
  const result = await undoHistory(req.params.id);

  if (result === "HISTORY_NOT_FOUND") {
    return res.status(404).json({ message: "Riwayat tidak ditemukan" });
  }
  if (result === "ALREADY_UNDONE") {
    return res.status(409).json({ message: "Perubahan ini sudah dibatalkan" });
  }
  if (result === "COURSE_NOT_FOUND") {
    return res.status(404).json({ message: "Kursus sudah tidak ada" });
  }
  if (result === "COURSE_EXISTS") {
    return res
      .status(409)
      .json({ message: "Kursus dengan id ini sudah ada lagi" });
  }
  if (result === "CANNOT_UNDO") {
    return res
      .status(409)
      .json({ message: "Perubahan ini tidak bisa dibatalkan" });
  }

  res.json({ message: "Perubahan berhasil dibatalkan" });
});

// POST /course/:id/review -> user yang login memberi bintang 1-5 (dan komentar)
app.post("/course/:id/review", verifyToken, async (req, res) => {
  const { rating, comment } = req.body;
  const result = await addReview({
    userId: req.user.id,
    courseId: Number(req.params.id),
    rating,
    comment,
  });

  if (result === "INVALID_RATING") {
    return res
      .status(400)
      .json({ message: "Rating harus angka bulat 1 sampai 5" });
  }
  if (result === "COURSE_NOT_FOUND") {
    return res.status(404).json({ message: "Kursus tidak ditemukan" });
  }
  if (result === "ALREADY_REVIEWED") {
    return res
      .status(409)
      .json({ message: "Kamu sudah memberi review untuk kursus ini" });
  }
  res
    .status(201)
    .json({ message: "Review berhasil dikirim", rating: result.courseRating });
});

// GET /course/:id/reviews -> ringkasan rating dan persentase tiap bintang (terbuka untuk umum)
app.get("/course/:id/reviews", async (req, res) => {
  const summary = await getReviewSummary(Number(req.params.id));
  res.json(summary);
});

// POST /register -> daftar user baru
app.post("/register", async (req, res) => {
  const { fullname, username, password, email } = req.body;

  if (!fullname || !username || !password || !email) {
    return res.status(400).json({ message: "Semua data wajib diisi" });
  }

  try {
    const user = await registerUser({ fullname, username, password, email });
    res.status(201).json({
      message: "Register berhasil",
      user: {
        id: user.id,
        fullname: user.fullName,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ message: "Email sudah terdaftar" });
    }
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

// POST /login -> masuk dan dapat token
// batasi percobaan login: maksimal 5 kali gagal per 15 menit per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: {
    message: "Terlalu banyak percobaan login. Coba lagi dalam 15 menit.",
  },
});

app.post("/login", loginLimiter, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email dan password wajib diisi" });
  }

  try {
    const token = await loginUser({ email, password });

    if (!token) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    if (token === "NOT_VERIFIED") {
      return res.status(403).json({
        message: "Email belum diverifikasi. Cek email kamu dulu.",
      });
    }

    res.json({ message: "Login berhasil", token });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

// POST /forgot-password -> minta link reset password lewat email
app.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email wajib diisi" });
  }

  try {
    await requestPasswordReset(email);
    // jawaban SAMA, baik email terdaftar maupun tidak
    res.json({
      message: "Jika email terdaftar, link reset password sudah dikirim.",
    });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

// POST /reset-password -> simpan password baru memakai kode reset
app.post("/reset-password", async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res
      .status(400)
      .json({ message: "Token dan password baru wajib diisi" });
  }

  try {
    const user = await resetPassword(token, newPassword);

    if (!user) {
      return res
        .status(400)
        .json({ message: "Token reset tidak valid atau sudah kedaluwarsa" });
    }

    res.json({ message: "Password berhasil diubah" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

// GET /verify-email?token=... -> verifikasi email dari link di email
app.get("/verify-email", async (req, res) => {
  const { token } = req.query;

  if (!token) {
    return res.status(400).json({ message: "Invalid Verification Token" });
  }

  try {
    const user = await verifyEmail(token);

    if (!user) {
      return res.status(400).json({ message: "Invalid Verification Token" });
    }

    res.json({ message: "Email Verified Successfully" });
  } catch (error) {
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

// POST /upload -> upload gambar (form-data, key: file)
app.post("/upload", (req, res) => {
  upload.single("file")(req, res, (error) => {
    // error dari multer (tipe file salah, ukuran terlalu besar, dll)
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    // tidak ada file yang dikirim
    if (!req.file) {
      return res.status(400).json({ message: "File wajib diupload" });
    }

    res.json({
      message: "Upload berhasil",
      file: {
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size,
      },
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});
