const { Op } = require("sequelize");
const {
  Course,
  Category,
  Tutor,
  Module,
  Material,
  Question,
  AnswerOption,
} = require("../models");
// Ambil modul + materi milik kursus (dipakai di daftar dan detail kursus)
const curriculumInclude = {
  model: Module,
  include: [
    {
      model: Material,
      include: [{ model: Question, include: [{ model: AnswerOption }] }],
    },
  ],
};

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
  order.push(["id", "ASC"]);
  order.push([Module, "position", "ASC"]);
  order.push([Module, Material, "position", "ASC"]);
  order.push([Module, Material, Question, "id", "ASC"]);
  order.push([Module, Material, Question, AnswerOption, "id", "ASC"]);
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
    curriculumInclude,
  ];

  const courses = await Course.findAll({ where, include, order });
  return courses;
}
// SELECT satu kursus berdasarkan id
async function getCourseById(id) {
  const course = await Course.findByPk(id, {
    include: [
      { model: Category, attributes: ["id", "name"] },
      { model: Tutor },
      curriculumInclude,
    ],
    order: [
      [Module, "position", "ASC"],
      [Module, Material, "position", "ASC"],
      [Module, Material, Question, "id", "ASC"],
      [Module, Material, Question, AnswerOption, "id", "ASC"],
    ],
  });
  return course;
}

// INSERT kursus baru
async function createCourse(data) {
  const { categoryName, tutorName, tutorRole, ...values } = data;

  // rating tidak boleh diisi admin: kursus baru selalu mulai dari 5.0,
  // lalu berubah mengikuti review user
  values.rating = 5.0;

  // cari kategori berdasarkan nama, kalau belum ada dibuat baru
  if (categoryName) {
    const [category] = await Category.findOrCreate({
      where: { name: categoryName },
    });
    values.categoryId = category.id;
  }

  // cari tutor berdasarkan nama, kalau belum ada dibuat baru
  if (tutorName) {
    const [tutor] = await Tutor.findOrCreate({
      where: { fullName: tutorName },
      defaults: { jobTitle: tutorRole || "" },
    });
    values.tutorId = tutor.id;
  }

  const course = await Course.create(values);
  return getCourseById(course.id);
}

// UPDATE kursus berdasarkan id
async function updateCourse(id, data) {
  const course = await Course.findByPk(id);
  if (!course) {
    return null;
  }

  const { categoryName, tutorName, tutorRole, ...values } = data;

  // rating tidak boleh diubah admin, nilainya dari review user
  delete values.rating;

  if (categoryName) {
    const [category] = await Category.findOrCreate({
      where: { name: categoryName },
    });
    values.categoryId = category.id;
  }

  if (tutorName) {
    const [tutor] = await Tutor.findOrCreate({
      where: { fullName: tutorName },
      defaults: { jobTitle: tutorRole || "" },
    });
    values.tutorId = tutor.id;
  }

  await course.update(values);
  return getCourseById(id);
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
