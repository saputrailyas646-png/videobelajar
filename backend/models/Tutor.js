const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Tutor = sequelize.define(
  "Tutor",
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
    },
    fullName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    jobTitle: {
      type: DataTypes.STRING(100),
    },
    company: {
      type: DataTypes.STRING(100),
    },
    photoUrl: {
      type: DataTypes.STRING(500),
    },
  },
  {
    tableName: "tutors",
    timestamps: false,
  },
);

module.exports = Tutor;
