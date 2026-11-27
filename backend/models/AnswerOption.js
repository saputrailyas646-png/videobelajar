const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const AnswerOption = sequelize.define(
  "AnswerOption",
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
    },
    questionId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    optionText: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    isCorrect: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: "answer_options",
    timestamps: false,
  },
);

module.exports = AnswerOption;
