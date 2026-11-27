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

Category.hasMany(Course, { foreignKey: "categoryId" });
Course.belongsTo(Category, { foreignKey: "categoryId" });

Tutor.hasMany(Course, { foreignKey: "tutorId" });
Course.belongsTo(Tutor, { foreignKey: "tutorId" });

Course.hasMany(Module, { foreignKey: "courseId" });
Module.belongsTo(Course, { foreignKey: "courseId" });

Course.hasMany(Pretest, { foreignKey: "courseId" });
Pretest.belongsTo(Course, { foreignKey: "courseId" });

Module.hasMany(Material, { foreignKey: "moduleId" });
Material.belongsTo(Module, { foreignKey: "moduleId" });

Pretest.hasMany(Question, { foreignKey: "pretestId" });
Question.belongsTo(Pretest, { foreignKey: "pretestId" });

Material.hasMany(Question, { foreignKey: "materialId" });
Question.belongsTo(Material, { foreignKey: "materialId" });

Question.hasMany(AnswerOption, { foreignKey: "questionId" });
AnswerOption.belongsTo(Question, { foreignKey: "questionId" });

User.hasMany(Enrollment, { foreignKey: "userId" });
Enrollment.belongsTo(User, { foreignKey: "userId" });
Course.hasMany(Enrollment, { foreignKey: "courseId" });
Enrollment.belongsTo(Course, { foreignKey: "courseId" });

User.hasMany(Order, { foreignKey: "userId" });
Order.belongsTo(User, { foreignKey: "userId" });
Course.hasMany(Order, { foreignKey: "courseId" });
Order.belongsTo(Course, { foreignKey: "courseId" });

Order.hasMany(Payment, { foreignKey: "orderId" });
Payment.belongsTo(Order, { foreignKey: "orderId" });

User.hasMany(Review, { foreignKey: "userId" });
Review.belongsTo(User, { foreignKey: "userId" });
Course.hasMany(Review, { foreignKey: "courseId" });
Review.belongsTo(Course, { foreignKey: "courseId" });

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
};

