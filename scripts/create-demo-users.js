import { sequelize } from "../lib/database.cjs";
import bcrypt from "bcryptjs";

import { DataTypes } from "sequelize";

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

async function createDemoUsers() {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected successfully");

    // Check if demo users already exist
    const existingAdmin = await User.findByPk(1);
    const existingCustomer = await User.findByPk(2);

    if (!existingAdmin) {
      console.log("Creating admin user (ID: 1)...");
      await User.create({
        id: 1, // Force ID to be 1
        username: "admin",
        email: "staff@demo.com",
        password_hash: await bcrypt.hash("demo123", 10),
        full_name: "Admin User",
        role: "admin",
      });
      console.log("✅ Admin user created");
    } else {
      console.log("✅ Admin user already exists");
    }

    if (!existingCustomer) {
      console.log("Creating customer user (ID: 2)...");
      await User.create({
        id: 2, // Force ID to be 2
        username: "customer",
        email: "customer@demo.com",
        password_hash: await bcrypt.hash("demo123", 10),
        full_name: "Demo Customer",
        role: "customer",
      });
      console.log("✅ Customer user created");
    } else {
      console.log("✅ Customer user already exists");
    }

    // Verify users exist
    const admin = await User.findByPk(1);
    const customer = await User.findByPk(2);

    console.log("\n📋 Demo Users Summary:");
    console.log(`Admin (ID: ${admin?.id}): ${admin?.email} - ${admin?.role}`);
    console.log(
      `Customer (ID: ${customer?.id}): ${customer?.email} - ${customer?.role}`
    );

    console.log("\n🚀 Demo users are ready!");
    console.log("You can now login with:");
    console.log("- Admin: staff@demo.com / demo123");
    console.log("- Customer: customer@demo.com / demo123");
  } catch (error) {
    console.error("❌ Error creating demo users:", error);
  } finally {
    await sequelize.close();
  }
}

createDemoUsers();
