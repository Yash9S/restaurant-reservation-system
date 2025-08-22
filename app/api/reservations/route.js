import { sequelize } from "../../../lib/database.cjs";
import jwt from "jsonwebtoken";

// Import models
const { DataTypes } = require("sequelize");

// Define models inline (you can move these to separate files later)
const RestaurantArea = sequelize.define(
  "RestaurantArea",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(50), allowNull: false },
    description: { type: DataTypes.TEXT },
  },
  { tableName: "restaurant_areas", timestamps: false }
);

const RestaurantTable = sequelize.define(
  "RestaurantTable",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    table_number: { type: DataTypes.STRING(20), allowNull: false },
    capacity: { type: DataTypes.INTEGER, allowNull: false },
    area_id: { type: DataTypes.INTEGER },
    special_features: { type: DataTypes.TEXT },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  { tableName: "restaurant_tables", timestamps: false }
);

const TimeSlot = sequelize.define(
  "TimeSlot",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    table_id: { type: DataTypes.INTEGER },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    start_time: { type: DataTypes.TIME, allowNull: false },
    end_time: { type: DataTypes.TIME, allowNull: false },
    price_per_person: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.0 },
    is_available: { type: DataTypes.BOOLEAN, defaultValue: true },
    special_notes: { type: DataTypes.TEXT },
  },
  {
    tableName: "time_slots",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

const Reservation = sequelize.define(
  "Reservation",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    customer_id: { type: DataTypes.INTEGER },
    time_slot_id: { type: DataTypes.INTEGER },
    party_size: { type: DataTypes.INTEGER, allowNull: false },
    status: {
      type: DataTypes.ENUM("pending", "confirmed", "cancelled", "completed"),
      defaultValue: "confirmed",
    },
  },
  {
    tableName: "reservations",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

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

// Define associations
RestaurantArea.hasMany(RestaurantTable, {
  foreignKey: "area_id",
  as: "tables",
});
RestaurantTable.belongsTo(RestaurantArea, {
  foreignKey: "area_id",
  as: "area",
});
RestaurantTable.hasMany(TimeSlot, { foreignKey: "table_id", as: "timeSlots" });
TimeSlot.belongsTo(RestaurantTable, { foreignKey: "table_id", as: "table" });
TimeSlot.hasMany(Reservation, {
  foreignKey: "time_slot_id",
  as: "reservations",
});
Reservation.belongsTo(TimeSlot, { foreignKey: "time_slot_id", as: "timeSlot" });
Reservation.belongsTo(User, { foreignKey: "customer_id", as: "customer" });

// Helper function to verify JWT token
const verifyToken = (req) => {
  console.log(
    "Reservations API - Headers received:",
    Object.fromEntries(req.headers.entries())
  );

  const authHeader = req.headers.get("authorization");
  console.log("Reservations API - Authorization header:", authHeader);

  // Check JWT_SECRET exists
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET not found in environment variables");
    throw new Error("Server configuration error - JWT_SECRET missing");
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    console.log("Reservations API - No valid authorization header found");
    throw new Error("No token provided");
  }
  const token = authHeader.substring(7);
  console.log(
    "Reservations API - Token extracted:",
    token.substring(0, 20) + "..."
  );
  console.log(
    "Reservations API - JWT_SECRET available:",
    !!process.env.JWT_SECRET
  );

  return jwt.verify(token, process.env.JWT_SECRET);
};

export async function GET(req) {
  try {
    await sequelize.authenticate();

    // Verify authentication
    const decoded = verifyToken(req);
    const userId = decoded.userId;
    console.log("Reservations API - User ID from token:", userId);

    const { searchParams } = new URL(req.url);
    const { status, page = 1, limit = 10 } = Object.fromEntries(searchParams);

    // Build where conditions
    const whereConditions = { customer_id: userId };
    if (status) {
      whereConditions.status = status;
    }
    console.log("Reservations API - Where conditions:", whereConditions);

    // Get user's reservations
    const reservations = await Reservation.findAll({
      where: whereConditions,
      include: [
        {
          model: TimeSlot,
          as: "timeSlot",
          include: [
            {
              model: RestaurantTable,
              as: "table",
              include: [
                {
                  model: RestaurantArea,
                  as: "area",
                },
              ],
            },
          ],
        },
        {
          model: User,
          as: "customer",
          attributes: ["id", "full_name", "email"],
        },
      ],
      order: [["created_at", "DESC"]],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
    });

    console.log(
      "Reservations API - Raw reservations data:",
      JSON.stringify(reservations, null, 2)
    );

    // Get total count
    const total = await Reservation.count({ where: whereConditions });
    console.log("Reservations API - Found reservations:", reservations.length);
    console.log("Reservations API - Total count:", total);

    return Response.json({
      success: true,
      data: {
        reservations,
        total,
        page: parseInt(page),
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    console.error("Get reservations error:", error);

    if (error.message === "No token provided") {
      return Response.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    if (error.name === "JsonWebTokenError") {
      return Response.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    return Response.json(
      {
        success: false,
        message: "Server error while fetching reservations",
      },
      { status: 500 }
    );
  }
}

export async function PUT(req) {
  try {
    await sequelize.authenticate();

    // Verify authentication
    const decoded = verifyToken(req);
    const userId = decoded.userId;

    const { reservation_id, status } = await req.json();

    if (!reservation_id) {
      return Response.json(
        { success: false, message: "Reservation ID is required" },
        { status: 400 }
      );
    }

    // Find the reservation
    const reservation = await Reservation.findOne({
      where: { id: reservation_id, customer_id: userId },
    });

    if (!reservation) {
      return Response.json(
        { success: false, message: "Reservation not found" },
        { status: 404 }
      );
    }

    // Update the reservation
    const updateData = {};
    if (status) updateData.status = status;

    await reservation.update(updateData);

    return Response.json({
      success: true,
      message: "Reservation updated successfully",
      data: { reservation },
    });
  } catch (error) {
    console.error("Update reservation error:", error);

    if (error.message === "No token provided") {
      return Response.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    if (error.name === "JsonWebTokenError") {
      return Response.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    return Response.json(
      {
        success: false,
        message: "Server error while updating reservation",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    await sequelize.authenticate();

    // Verify authentication
    const decoded = verifyToken(req);
    const userId = decoded.userId;

    const { searchParams } = new URL(req.url);
    const { reservation_id } = Object.fromEntries(searchParams);

    if (!reservation_id) {
      return Response.json(
        { success: false, message: "Reservation ID is required" },
        { status: 400 }
      );
    }

    // Find the reservation
    const reservation = await Reservation.findOne({
      where: { id: reservation_id, customer_id: userId },
      include: [
        {
          model: TimeSlot,
          as: "timeSlot",
        },
      ],
    });

    if (!reservation) {
      return Response.json(
        { success: false, message: "Reservation not found" },
        { status: 404 }
      );
    }

    // Cancel the reservation
    await reservation.update({ status: "cancelled" });

    // Mark time slot as available again
    if (reservation.timeSlot) {
      await reservation.timeSlot.update({ is_available: true });
    }

    return Response.json({
      success: true,
      message: "Reservation cancelled successfully",
    });
  } catch (error) {
    console.error("Cancel reservation error:", error);

    if (error.message === "No token provided") {
      return Response.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    if (error.name === "JsonWebTokenError") {
      return Response.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    return Response.json(
      {
        success: false,
        message: "Server error while cancelling reservation",
      },
      { status: 500 }
    );
  }
}
