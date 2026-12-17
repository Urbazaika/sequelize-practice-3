const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Post = sequelize.define('Post', {
  title: { type: DataTypes.STRING, allowNull: false },
  publishedAt: { type: DataTypes.DATE, allowNull: false },
  status: {
    type: DataTypes.ENUM('draft', 'published', 'archived'),
    defaultValue: 'draft'
  },
  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW } // добавлено для задания 5
}, {
  timestamps: false
});

module.exports = Post;