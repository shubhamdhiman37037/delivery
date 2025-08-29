module.exports = (Sequelize, sequelize, DataTypes) => {
  return sequelize.define(
    "notifications",
    {
      ...require("./core")(Sequelize, DataTypes),
      sendBy: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      sendTo: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("accepted", "rejected", "pending"),
        defaultValue: "pending",
      },
    },
    { tableName: "notifications" }
  );
};
