const Sequelize = require("sequelize");
const bookingModel = require("./bookingModel");
const reviewModel = require("./reviewModel");
const notificationModel = require("./notificationModel");
const questionsModel = require("./questionsModel");
const sequelize = require("../config/DBconnect").sequelize;
module.exports = {
  userModel: require("../models/userModel")(
    Sequelize,
    sequelize,
    Sequelize.DataTypes
  ),
  bookingModel: require("../models/bookingModel")(
    Sequelize,
    sequelize,
    Sequelize.DataTypes
  ),
  cmsModel: require("../models/cmsModel")(
    Sequelize,
    sequelize,
    Sequelize.DataTypes
  ),
  reviewModel: require("../models/reviewModel")(
    Sequelize,
    sequelize,
    Sequelize.DataTypes
  ),
  notificationModel: require("../models/notificationModel")(
    Sequelize,
    sequelize,
    Sequelize.DataTypes
  ),
  questionsModel: require("../models/questionsModel")(
    Sequelize,
    sequelize,
    Sequelize.DataTypes
  ),
  answersModel: require("../models/answersModel")(
    Sequelize,
    sequelize,
    Sequelize.DataTypes
  ),
};
