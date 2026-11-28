const express = require("express");
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require("./services/courseService");

const app = express();
const PORT = 3000;

// supaya server bisa membaca data JSON yang dikirim
app.use(express.json());

// GET /course -> lihat semua kursus
app.get("/course", async (req, res) => {
  const courses = await getAllCourses();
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
app.post("/course", async (req, res) => {
  const course = await createCourse(req.body);
  res.status(201).json(course);
});

// PATCH /course/:id -> ubah kursus
app.patch("/course/:id", async (req, res) => {
  const course = await updateCourse(req.params.id, req.body);
  if (!course) {
    return res.status(404).json({ message: "Kursus tidak ditemukan" });
  }
  res.json(course);
});

// DELETE /course/:id -> hapus kursus
app.delete("/course/:id", async (req, res) => {
  const course = await deleteCourse(req.params.id);
  if (!course) {
    return res.status(404).json({ message: "Kursus tidak ditemukan" });
  }
  res.json({ message: "Kursus berhasil dihapus", course });
});

app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});
