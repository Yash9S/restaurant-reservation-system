import { sequelize } from "../../../../lib/database";
import jwt from "jsonwebtoken";
import { Op } from "sequelize";

const { DataTypes } = require("sequelize");

// Define models (same as before - you should move these to separate files)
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
    special_requests: { type: DataTypes.TEXT },
    total_amount: { type: DataTypes.DECIMAL(10, 2) },
  },
  {
    tableName: "reservations",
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

const authenticate = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Authentication required");
  }
  const token = authHeader.substring(7);
  return jwt.verify(token, process.env.JWT_SECRET);
};

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res
      .status(405)
      .json({ success: false, message: "Method not allowed" });
  }

  try {
    await sequelize.authenticate();
    const { id } = req.query;

    if (req.method === "GET") {
      // Get time slot details
      const timeSlot = await TimeSlot.findByPk(id, {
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
      });

      if (!timeSlot) {
        return res.status(404).json({
          success: false,
          message: "Time slot not found",
        });
      }

      // Check if already reserved
      const existingReservation = await Reservation.findOne({
        where: {
          time_slot_id: id,
          status: { [Op.in]: ["confirmed", "pending"] },
        },
      });

      res.status(200).json({
        success: true,
        data: {
          timeSlot,
          isAvailable: timeSlot.is_available && !existingReservation,
        },
      });
    } else if (req.method === "POST") {
      // Book the time slot
      const user = authenticate(req);
      const { party_size, special_requests } = req.body;

      if (!party_size) {
        return res.status(400).json({
          success: false,
          message: "Party size is required",
        });
      }

      // Get time slot with table details
      const timeSlot = await TimeSlot.findByPk(id, {
        include: [{ model: RestaurantTable, as: "table" }],
      });

      if (!timeSlot || !timeSlot.is_available) {
        return res.status(400).json({
          success: false,
          message: "Time slot is not available",
        });
      }

      // Check table capacity
      if (party_size > timeSlot.table.capacity) {
        return res.status(400).json({
          success: false,
          message: "Party size exceeds table capacity",
        });
      }

      // Check if already reserved
      const existingReservation = await Reservation.findOne({
        where: {
          time_slot_id: id,
          status: { [Op.in]: ["confirmed", "pending"] },
        },
      });

      if (existingReservation) {
        return res.status(400).json({
          success: false,
          message: "Time slot already reserved",
        });
      }

      // Calculate total amount
      const total_amount =
        parseFloat(timeSlot.price_per_person) * parseInt(party_size);

      // Create reservation using transaction
      const reservation = await sequelize.transaction(async (t) => {
        // Create the reservation
        const newReservation = await Reservation.create(
          {
            customer_id: user.userId,
            time_slot_id: id,
            party_size: parseInt(party_size),
            special_requests: special_requests || null,
            total_amount,
            status: "confirmed",
          },
          { transaction: t }
        );

        // Mark time slot as unavailable
        await timeSlot.update({ is_available: false }, { transaction: t });

        return newReservation;
      });

      res.status(201).json({
        success: true,
        message: "Reservation booked successfully",
        data: { reservation },
      });
    }
  } catch (error) {
    console.error("Book reservation API error:", error);

    if (error.message === "Authentication required") {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while processing reservation",
    });
  }
}
