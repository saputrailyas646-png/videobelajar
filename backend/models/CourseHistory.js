const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const CourseHistory = sequelize.define(
  "CourseHistory",
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
    },
    courseId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: "course_id",
    },
    userId: {
      type: DataTypes.BIGINT,
      field: "user_id",
    },
    action: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    beforeData: {
      type: DataTypes.JSON,
      field: "before_data",
    },
    afterData: {
      type: DataTypes.JSON,
      field: "after_data",
    },
    isUndone: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: "is_undone",
    },
    undoneAt: {
      type: DataTypes.DATE,
      field: "undone_at",
    },
    createdAt: {
      type: DataTypes.DATE,
      field: "created_at",
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "course_histories",
    timestamps: false,
  },
);

module.exports = CourseHistory;
