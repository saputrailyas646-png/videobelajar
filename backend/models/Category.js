const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Category = sequelize.define(
  "Category",
  {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
  },
  {
    tableName: "categories",
    timestamps: false,
    indexes: [{ name: "idx_categories_name", unique: true, fields: ["name"] }],
  },
);

module.exports = Category;
