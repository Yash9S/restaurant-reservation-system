import { sequelize } from "../../../../../lib/database.cjs";
import jwt from "jsonwebtoken";

const { DataTypes } = require("sequelize");

// Define models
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

// Helper function to verify JWT token
const verifyToken = (req) => {
  console.log("=== BOOKING API TOKEN VERIFICATION ===");
  console.log("Request headers keys:", Array.from(req.headers.keys()));

  // Log all headers for debugging
  const allHeaders = {};
  for (const [key, value] of req.headers.entries()) {
    allHeaders[key] = value;
  }
  console.log("All headers:", allHeaders);

  // Check JWT_SECRET exists
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET not found in environment variables");
    throw new Error("Server configuration error - JWT_SECRET missing");
  }

  const authHeader = req.headers.get("authorization");
  console.log("Authorization header value:", authHeader);

  if (!authHeader) {
    console.log("❌ No authorization header found");
    throw new Error("No token provided");
  }

  if (!authHeader.startsWith("Bearer ")) {
    console.log("❌ Authorization header doesn't start with 'Bearer '");
    throw new Error("Invalid token format");
  }

  const token = authHeader.substring(7);
  console.log("Token extracted:", token.substring(0, 20) + "...");
  console.log("Token length:", token.length);
  console.log("JWT_SECRET available:", !!process.env.JWT_SECRET);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ Token verification successful:", decoded);
    return decoded;
  } catch (error) {
    console.error("❌ Token verification failed:", error.message);
    throw error;
  }
};

export async function POST(req, { params }) {
  try {
    // Verify authentication
    const decoded = verifyToken(req);
    const userId = decoded.userId;
    console.log("Booking API - User ID from token:", userId);
    console.log("Booking API - User email from token:", decoded.email);

    // Get request body
    const { party_size, special_notes } = await req.json();

    // Validate input
    if (!party_size || party_size < 1) {
      return Response.json(
        { success: false, message: "Valid party size is required" },
        { status: 400 }
      );
    }

    // Await params for Next.js 15
    const resolvedParams = await params;
    const timeSlotId = parseInt(resolvedParams.id);
    if (!timeSlotId) {
      return Response.json(
        { success: false, message: "Invalid time slot ID" },
        { status: 400 }
      );
    }

    // Check if time slot exists and is available
    const timeSlot = await TimeSlot.findByPk(timeSlotId);
    if (!timeSlot) {
      return Response.json(
        { success: false, message: "Time slot not found" },
        { status: 404 }
      );
    }

    if (!timeSlot.is_available) {
      return Response.json(
        { success: false, message: "Time slot is no longer available" },
        { status: 409 }
      );
    }

    // Check if there's already a reservation for this time slot
    const existingReservation = await Reservation.findOne({
      where: {
        time_slot_id: timeSlotId,
        status: { [sequelize.Sequelize.Op.in]: ["confirmed", "pending"] },
      },
    });

    if (existingReservation) {
      return Response.json(
        { success: false, message: "Time slot has already been booked" },
        { status: 409 }
      );
    }

    // Create the reservation
    const reservation = await Reservation.create({
      customer_id: userId,
      time_slot_id: timeSlotId,
      party_size: parseInt(party_size),
      status: "confirmed",
    });

    // Mark time slot as unavailable
    await timeSlot.update({ is_available: false });

    // Get user details for response
    const user = await User.findByPk(userId);

    return Response.json({
      success: true,
      message: "Reservation booked successfully",
      data: {
        reservation: {
          id: reservation.id,
          party_size: reservation.party_size,
          status: reservation.status,
          created_at: reservation.created_at,
        },
        timeSlot: {
          id: timeSlot.id,
          date: timeSlot.date,
          start_time: timeSlot.start_time,
          end_time: timeSlot.end_time,
          price_per_person: timeSlot.price_per_person,
        },
        customer: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
        },
      },
    });
  } catch (error) {
    console.error("Booking error:", error);

    if (error.message === "No token provided") {
      return Response.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    if (error.message === "Server configuration error - JWT_SECRET missing") {
      return Response.json(
        { success: false, message: "Server configuration error" },
        { status: 500 }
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
        message: "Server error while booking reservation",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
