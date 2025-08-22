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
    // Ensure database connection
    await sequelize.authenticate();
    console.log("Database connected successfully");

    const { email, password } = await req.json();

    console.log("Login attempt for email:", email);

    if (!email || !password) {
      return Response.json(
        { success: false, message: "Email and password are required" },
        { status: 400 }
      );
    }

    // Define predefined accounts with roles
    const predefinedAccounts = {
      "staff@demo.com": {
        role: "admin",
        full_name: "Admin User",
        username: "admin",
      },
      "customer@demo.com": {
        role: "customer",
        full_name: "Demo Customer",
        username: "customer",
      },
    };

    let user;
    let userRole = "customer"; // default role

    // Check if it's a predefined account
    if (predefinedAccounts[email.toLowerCase()]) {
      // For demo accounts, accept any password for simplicity
      // In production, you'd want proper password validation
      const accountInfo = predefinedAccounts[email.toLowerCase()];

      user = {
        id: email === "staff@demo.com" ? 1 : 2, // Demo IDs
        email: email.toLowerCase(),
        full_name: accountInfo.full_name,
        username: accountInfo.username,
        role: accountInfo.role,
        phone: null,
        created_at: new Date(),
        updated_at: new Date(),
      };

      userRole = accountInfo.role;
      console.log(`Demo account login: ${email} with role: ${userRole}`);
    } else {
      // Try to find user in database
      user = await User.findOne({ where: { email } });
      console.log("Database user found:", user ? "Yes" : "No");

      if (!user) {
        return Response.json(
          { success: false, message: "Invalid email or password" },
          { status: 401 }
        );
      }

      // Check password for database users
      const isValidPassword = await bcrypt.compare(
        password,
        user.password_hash
      );
      console.log("Password valid:", isValidPassword);

      if (!isValidPassword) {
        return Response.json(
          { success: false, message: "Invalid email or password" },
          { status: 401 }
        );
      }

      // Convert Sequelize instance to plain object
      user = user.toJSON();
      userRole = user.role || "customer"; // Default to customer if no role set
    }

    // Check JWT_SECRET exists
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET not found in environment variables");
      return Response.json(
        { success: false, message: "Server configuration error" },
        { status: 500 }
      );
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        role: userRole,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || "24h" }
    );

    console.log("Token generated successfully for role:", userRole);

    // Return user data (without password_hash if it exists)
    const { password_hash, ...userData } = user;

    return Response.json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          ...userData,
          role: userRole,
        },
        token,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return Response.json(
      {
        success: false,
        message: "Server error during login",
        error: process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
