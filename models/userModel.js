module.exports = (Sequelize, sequelize, DataTypes) => {
  return sequelize.define(
    "users",
    {
      ...require("./core")(Sequelize, DataTypes),
      fullName: {
        type: DataTypes.STRING(50),
        defaultValue: null,
      },
      email: {
        type: DataTypes.STRING(100),
        defaultValue: null,
      },
      countryCode: {
        type: DataTypes.INTEGER,
        defaultValue: null,
      },
      phoneNo: {
        type: DataTypes.STRING(50),
        defaultValue: null,
      },
      password: {
        type: DataTypes.STRING(150),
        defaultValue: null,
      },
      otp: {
        type: DataTypes.INTEGER(6),
        defaultValue: null,
      },
      token: {
        type: DataTypes.STRING(500),
        defaultValue: null,
      },
      role: {
        type: DataTypes.ENUM("driver", "user"),
        defaultValue: "user",
      },
    },
    { tableName: "users" }
  );
};
