const Course = require("../models/Course");

// SELECT semua kursus
async function getAllCourses() {
  const courses = await Course.findAll();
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
