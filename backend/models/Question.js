const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Question = sequelize.define(
  "Question",
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
    },
    pretestId: {
      type: DataTypes.BIGINT,
    },
    materialId: {
      type: DataTypes.BIGINT,
    },
    questionText: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    tableName: "questions",
    timestamps: false,
  },
);

module.exports = Question;
