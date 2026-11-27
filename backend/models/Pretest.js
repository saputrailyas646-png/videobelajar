const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Pretest = sequelize.define(
  "Pretest",
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
    },
    courseId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    passingScore: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 70,
    },
  },
  {
    tableName: "pretests",
    timestamps: false,
  },
);

module.exports = Pretest;

