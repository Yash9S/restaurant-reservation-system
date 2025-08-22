// scripts/seedDemoUsers.js
import { sequelize } from "../lib/database";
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

async function seedDemoUsers() {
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
        password: "demo123", // You can use any password
        full_name: "Admin User",
        phone: "+1234567890",
        role: "admin",
      },
      {
        username: "customer",
        email: "customer@demo.com",
        password: "demo123", // You can use any password
        full_name: "Demo Customer",
        phone: "+1234567891",
        role: "customer",
      },
    ];

    // Create or update demo users
    for (const userData of demoUsers) {
      // Check if user already exists
      const existingUser = await User.findOne({
        where: { email: userData.email },
      });

      if (existingUser) {
        console.log(`User ${userData.email} already exists, updating...`);

        // Update existing user
        const hashedPassword = await bcrypt.hash(userData.password, 12);
        await existingUser.update({
          username: userData.username,
          password_hash: hashedPassword,
          full_name: userData.full_name,
          phone: userData.phone,
          role: userData.role,
        });

        console.log(
          `Updated user: ${userData.email} with role: ${userData.role}`
        );
      } else {
        // Create new user
        const hashedPassword = await bcrypt.hash(userData.password, 12);

        const newUser = await User.create({
          username: userData.username,
          email: userData.email,
          password_hash: hashedPassword,
          full_name: userData.full_name,
          phone: userData.phone,
          role: userData.role,
        });

        console.log(
          `Created user: ${userData.email} with role: ${userData.role}`
        );
      }
    }

    console.log("\n=== Demo Users Created Successfully ===");
    console.log("You can now login with:");
    console.log("1. staff@demo.com (password: demo123) - Admin role");
    console.log("2. customer@demo.com (password: demo123) - Customer role");
    console.log("3. Any other email will be treated as customer role");
    console.log("=====================================\n");
  } catch (error) {
    console.error("Error seeding demo users:", error);
  } finally {
    await sequelize.close();
  }
}

// Run the seeding function
seedDemoUsers();
