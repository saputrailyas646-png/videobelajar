const { Op } = require("sequelize");
const { Course, Category, Tutor } = require("../models");

// SELECT semua kursus (bisa filter, sort, dan search)
async function getAllCourses({ topic, sortBy, search } = {}) {
  // search: cari kata di judul kursus (WHERE title LIKE %kata%)
  const where = {};
  if (search) {
    where.title = { [Op.like]: `%${search}%` };
  }

  // sort: hanya kolom yang diizinkan (ORDER BY ... ASC)
  const allowedSort = ["price", "rating", "title"];
  const order = allowedSort.includes(sortBy) ? [[sortBy, "ASC"]] : [];

  // filter topic: sambungkan ke kategori, lalu cocokkan namanya
  const include = [
    {
      model: Category,
      attributes: ["id", "name"],
      where: topic ? { name: topic } : undefined,
    },
    {
      model: Tutor,
    },
  ];

  const courses = await Course.findAll({ where, include, order });
  return courses;
}

// SELECT satu kursus berdasarkan id
async function getCourseById(id) {
  const course = await Course.findByPk(id);
  return course;
}

// INSERT kursus baru
async function createCourse(data) {
  const course = await Course.create(data);
  return course;
}

// UPDATE kursus berdasarkan id
async function updateCourse(id, data) {
  const course = await Course.findByPk(id);
  if (!course) {
    return null;
  }
  await course.update(data);
  return course;
}

// DELETE kursus berdasarkan id
async function deleteCourse(id) {
  const course = await Course.findByPk(id);
  if (!course) {
    return null;
  }
  await course.destroy();
  return course;
}

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};
