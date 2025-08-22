import { sequelize } from "../lib/database.cjs";
import bcrypt from "bcryptjs";

import { DataTypes } from "sequelize";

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

async function setupDatabase() {
  try {
    // Sync all models
    await sequelize.sync({ force: true });
    console.log("✅ Database tables created successfully");

    // Create demo areas
    const areas = await RestaurantArea.bulkCreate([
      { name: "Indoor Main", description: "Main dining area" },
      { name: "Outdoor Patio", description: "Outdoor seating area" },
      { name: "Private Dining", description: "Private dining room" },
      { name: "Bar Area", description: "Bar seating area" },
    ]);
    console.log("✅ Restaurant areas created");

    // Create demo tables
    const tables = await RestaurantTable.bulkCreate([
      { table_number: "A1", capacity: 2, area_id: 1 },
      { table_number: "A2", capacity: 4, area_id: 1 },
      { table_number: "A3", capacity: 6, area_id: 1 },
      { table_number: "B1", capacity: 2, area_id: 2 },
      { table_number: "B2", capacity: 4, area_id: 2 },
      { table_number: "C1", capacity: 8, area_id: 3 },
      { table_number: "D1", capacity: 2, area_id: 4 },
      { table_number: "D2", capacity: 3, area_id: 4 },
    ]);
    console.log("✅ Restaurant tables created");

    // Create demo time slots for today and tomorrow
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const timeSlots = [];
    const times = ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"];

    for (const table of tables) {
      for (const time of times) {
        const endTime = new Date(`2000-01-01T${time}`);
        endTime.setHours(endTime.getHours() + 2);
        
        timeSlots.push({
          table_id: table.id,
          date: today.toISOString().split('T')[0],
          start_time: time,
          end_time: endTime.toTimeString().slice(0, 5),
          price_per_person: Math.floor(Math.random() * 50) + 25,
          is_available: true,
        });

        timeSlots.push({
          table_id: table.id,
          date: tomorrow.toISOString().split('T')[0],
          start_time: time,
          end_time: endTime.toTimeString().slice(0, 5),
          price_per_person: Math.floor(Math.random() * 50) + 25,
          is_available: true,
        });
      }
    }

    await TimeSlot.bulkCreate(timeSlots);
    console.log("✅ Time slots created");

    // Create demo users
    const hashedPassword = await bcrypt.hash("demo123", 12);
    const users = await User.bulkCreate([
      {
        username: "admin",
        email: "staff@demo.com",
        password_hash: hashedPassword,
        full_name: "Admin User",
        phone: "+1234567890",
        role: "admin",
      },
      {
        username: "customer",
        email: "customer@demo.com",
        password_hash: hashedPassword,
        full_name: "Demo Customer",
        phone: "+1234567891",
        role: "customer",
      },
    ]);
    console.log("✅ Demo users created");

    console.log("\n🎉 Database setup completed successfully!");
    console.log("\nDemo credentials:");
    console.log("Admin: staff@demo.com / demo123");
    console.log("Customer: customer@demo.com / demo123");
    console.log("\nYou can now start the application with: npm run dev");

  } catch (error) {
    console.error("❌ Error setting up database:", error);
  } finally {
    await sequelize.close();
  }
}

setupDatabase(); 