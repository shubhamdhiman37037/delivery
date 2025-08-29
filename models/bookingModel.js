module.exports = (Sequelize, sequelize, DataTypes) => {
  return sequelize.define(
    "bookings",
    {
      ...require("./core")(Sequelize, DataTypes),
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      driverId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      pickup_location: {
        type: DataTypes.STRING(50),
        defaultValue: null,
      },
      drop_location: {
        type: DataTypes.STRING(100),
        defaultValue: null,
      },
      no_Of_People: {
        type: DataTypes.INTEGER,
        defaultValue: null,
      },
      no_Of_Suitcase: {
        type: DataTypes.INTEGER,
        defaultValue: null,
      },
      date: {
        type: DataTypes.DATEONLY,
        defaultValue: null,
      },
      time: {
        type: DataTypes.TIME,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM("ongoing", "completed", "failed"),
        defaultValue: "ongoing",
      },
      rideType: {
        type: DataTypes.ENUM("Ride", "package", "By Air"),
        defaultValue: "Ride",
      },
      image: {
        type: DataTypes.STRING(),
        defaultValue: null,
      },
    },
    { tableName: "bookings" }
  );
};
