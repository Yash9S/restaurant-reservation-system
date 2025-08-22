import { sequelize } from "../../../../lib/database.cjs";
import { Op } from "sequelize";

// Import models
const { DataTypes } = require("sequelize");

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

export async function GET(req) {
  try {
    await sequelize.authenticate();

    const { searchParams } = new URL(req.url);
    const {
      date,
      party_size,
      area_id,
      price_min,
      price_max,
      page = 1,
      limit = 20,
      id,
    } = Object.fromEntries(searchParams);

    // If specific ID is requested, return that time slot
    if (id) {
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
        return Response.json(
          { success: false, message: "Time slot not found" },
          { status: 404 }
        );
      }

      return Response.json({
        success: true,
        data: {
          timeSlots: [timeSlot],
          total: 1,
          page: 1,
          limit: 1,
        },
      });
    }

    // Build where conditions for time slots
    const whereConditions = {
      is_available: true,
      date: {
        [Op.gte]: date || new Date().toISOString().split("T")[0],
      },
    };

    // Add price filter
    if (price_min || price_max) {
      whereConditions.price_per_person = {};
      if (price_min) whereConditions.price_per_person[Op.gte] = price_min;
      if (price_max) whereConditions.price_per_person[Op.lte] = price_max;
    }

    // Build table conditions
    const tableConditions = { is_active: true };
    if (party_size && !isNaN(parseInt(party_size))) {
      tableConditions.capacity = { [Op.gte]: parseInt(party_size) };
    }
    if (area_id) {
      tableConditions.area_id = area_id;
    }

    console.log("Party size filter:", party_size);
    console.log("Table conditions:", tableConditions);

    // Get available time slots
    let timeSlots = await TimeSlot.findAll({
      where: whereConditions,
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
      order: [
        ["date", "ASC"],
        ["start_time", "ASC"],
      ],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
    });

    console.log("Found time slots before filtering:", timeSlots.length);

    // Apply table filters manually if needed
    if (party_size && !isNaN(parseInt(party_size))) {
      const minCapacity = parseInt(party_size);
      timeSlots = timeSlots.filter(slot => slot.table && slot.table.capacity >= minCapacity);
      console.log("After party size filter:", timeSlots.length);
    }

    if (area_id) {
      timeSlots = timeSlots.filter(slot => slot.table && slot.table.area_id == area_id);
      console.log("After area filter:", timeSlots.length);
    }

    // Filter out slots with existing reservations
    const availableSlots = [];
    for (const slot of timeSlots) {
      const existingReservation = await Reservation.findOne({
        where: {
          time_slot_id: slot.id,
          status: { [Op.in]: ["confirmed", "pending"] },
        },
      });

      if (!existingReservation) {
        availableSlots.push(slot);
      }
    }

    return Response.json({
      success: true,
      data: {
        timeSlots: availableSlots,
        total: availableSlots.length,
        page: parseInt(page),
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    console.error("Get available time slots error:", error);
    return Response.json(
      {
        success: false,
        message: "Server error while fetching available time slots",
      },
      { status: 500 }
    );
  }
} 