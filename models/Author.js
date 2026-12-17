const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Author = sequelize.define('Author', {
  firstName: { type: DataTypes.STRING, allowNull: false },
  lastName: { type: DataTypes.STRING, allowNull: false },
  country: { type: DataTypes.STRING }
}, {
  timestamps: false
});

module.exports = Author;