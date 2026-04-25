const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Listing = sequelize.define('Listing', {
    farmer: { type: DataTypes.STRING, allowNull: false },
    crop: { type: DataTypes.STRING, allowNull: false },
    quantity: { type: DataTypes.FLOAT, allowNull: false },
    price: { type: DataTypes.FLOAT, allowNull: false },
    location: { type: DataTypes.STRING, allowNull: false },
    active: { type: DataTypes.BOOLEAN, defaultValue: true }
});

module.exports = Listing;
