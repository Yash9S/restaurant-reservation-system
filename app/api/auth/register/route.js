import { sequelize } from "../../../../lib/database.cjs";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const { DataTypes } = require("sequelize");

const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    full_name: { type: DataTypes.STRING(100), allowNull: false },
    phone: { type: DataTypes.STRING(20) },
    role: {
      type: DataTypes.ENUM("customer", "staff", "admin"),
      defaultValue: "customer",
    },
  },
  {
    tableName: "users",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export async function POST(req) {
  try {
    await sequelize.authenticate();

    const {
      username,
      email,
      password,
      full_name,
      phone,
      role = "customer",
    } = await req.json();

    // Validation
    if (!username || !email || !password || !full_name) {
      return Response.json(
        {
          success: false,
          message: "Username, email, password, and full name are required",
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        {
          success: false,
          message: "Password must be at least 6 characters long",
        },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      where: {
        [sequelize.Sequelize.Op.or]: [{ email }, { username }],
      },
    });

    if (existingUser) {
      return Response.json(
        {
          success: false,
          message: "User with this email or username already exists",
        },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      username,
      email,
      password_hash: hashedPassword,
      full_name,
      phone,
      role,
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || "fallback-secret",
      { expiresIn: process.env.JWT_EXPIRE || "24h" }
    );

    // Return user data (without password)
    const { password_hash, ...userData } = user.toJSON();

    return Response.json(
      {
        success: true,
        message: "User registered successfully",
        data: {
          user: userData,
          token,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);

    // Handle specific database errors
    if (error.name === "SequelizeUniqueConstraintError") {
      return Response.json(
        {
          success: false,
          message: "Email or username already exists",
        },
        { status: 400 }
      );
    }

    return Response.json(
      {
        success: false,
        message: "Server error during registration",
      },
      { status: 500 }
    );
  }
}
