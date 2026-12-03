const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const User = sequelize.define(
  "User",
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
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    passwordHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),
    },
    avatarUrl: {
      type: DataTypes.STRING(500),
    },
    role: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: "user",
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    token: {
      type: DataTypes.STRING(36),
      allowNull: true,
    },
    resetToken: {
      type: DataTypes.STRING(36),
      allowNull: true,
      field: "reset_token",
    },
    resetTokenExpires: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "reset_token_expires",
    },
  },
  {
    tableName: "users",
    timestamps: true,
    indexes: [
      {
        name: "idx_users_email",
        unique: true,
        fields: ["email"],
      },
    ],
  },
);

module.exports = User;
