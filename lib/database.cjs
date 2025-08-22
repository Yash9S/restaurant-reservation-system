const { Sequelize } = require('sequelize');
const path = require('path');

// Use SQLite for development since there's already a database.sqlite file
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(process.cwd(), 'database.sqlite'),
  dialectModule: require('sqlite3'),
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    timestamps: true,
    underscored: true,
  }
});

// Test the connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection has been established successfully.');
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
  }
};

// Only test connection in development
if (process.env.NODE_ENV === 'development') {
  testConnection();
}

module.exports = { sequelize }; 