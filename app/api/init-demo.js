// pages/api/init-demo.js
import { sequelize } from "../../lib/database";
import bcrypt from "bcryptjs";

const { DataTypes } = require("sequelize");

// Define User model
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

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed",
    });
  }

  try {
    // Connect to database
    await sequelize.authenticate();
    console.log("Database connected successfully");

    // Sync the User model (create table if it doesn't exist)
    await User.sync();
    console.log("User table synced");

    // Demo users to create
    const demoUsers = [
      {
        username: "admin",
        email: "staff@demo.com",
        password: "demo123",
        full_name: "Admin User",
        phone: "+1234567890",
        role: "admin",
      },
      {
        username: "customer",
        email: "customer@demo.com",
        password: "demo123",
        full_name: "Demo Customer",
        phone: "+1234567891",
        role: "customer",
      },
    ];

    const createdUsers = [];

    // Create or update demo users
    for (const userData of demoUsers) {
      // Check if user already exists
      const existingUser = await User.findOne({
        where: { email: userData.email },
      });

      const hashedPassword = await bcrypt.hash(userData.password, 12);

      if (existingUser) {
        // Update existing user
        await existingUser.update({
          username: userData.username,
          password_hash: hashedPassword,
          full_name: userData.full_name,
          phone: userData.phone,
          role: userData.role,
        });

        createdUsers.push({
          email: userData.email,
          role: userData.role,
          status: "updated",
        });
      } else {
        // Create new user
        const newUser = await User.create({
          username: userData.username,
          email: userData.email,
          password_hash: hashedPassword,
          full_name: userData.full_name,
          phone: userData.phone,
          role: userData.role,
        });

        createdUsers.push({
          email: userData.email,
          role: userData.role,
          status: "created",
        });
      }
    }

    res.status(200).json({
      success: true,
      message: "Demo users initialized successfully",
      data: {
        users: createdUsers,
        instructions: {
          admin_login: {
            email: "staff@demo.com",
            password: "demo123",
            role: "admin",
          },
          customer_login: {
            email: "customer@demo.com",
            password: "demo123",
            role: "customer",
          },
          note: "Any other email will default to customer role",
        },
      },
    });
  } catch (error) {
    console.error("Error initializing demo users:", error);
    res.status(500).json({
      success: false,
      message: "Error initializing demo users",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
}
