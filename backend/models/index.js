const Category = require("./Category");
const Tutor = require("./Tutor");
const User = require("./User");
const Course = require("./Course");
const Module = require("./Module");
const Material = require("./Material");
const Pretest = require("./Pretest");
const Question = require("./Question");
const AnswerOption = require("./AnswerOption");
const Enrollment = require("./Enrollment");
const Order = require("./Order");
const Payment = require("./Payment");
const Review = require("./Review");
const CourseHistory = require("./CourseHistory");

// Fungsi kecil untuk membuat relasi dua arah sekaligus.
// parent = tabel induk (satu), child = tabel anak (banyak),
// foreignKey = nama kolom penghubung di tabel anak.
// constraints: false = Sequelize TIDAK membuat foreign key di MySQL,
// karena foreign key akan kita buat sendiri dengan nama sesuai aturan.
// Relasi di kode (include, join) tetap jalan seperti biasa.
function link(parent, child, foreignKey) {
  parent.hasMany(child, { foreignKey, constraints: false });
  child.belongsTo(parent, { foreignKey, constraints: false });
}

link(Category, Course, "categoryId");
link(Tutor, Course, "tutorId");
link(Course, Module, "courseId");
link(Course, Pretest, "courseId");
link(Module, Material, "moduleId");
link(Pretest, Question, "pretestId");
link(Material, Question, "materialId");
link(Question, AnswerOption, "questionId");
link(User, Enrollment, "userId");
link(Course, Enrollment, "courseId");
link(User, Order, "userId");
link(Course, Order, "courseId");
link(Order, Payment, "orderId");
link(User, Review, "userId");
link(Course, Review, "courseId");

module.exports = {
  Category,
  Tutor,
  User,
  Course,
  Module,
  Material,
  Pretest,
  Question,
  AnswerOption,
  Enrollment,
  Order,
  Payment,
  Review,
  CourseHistory,
};
