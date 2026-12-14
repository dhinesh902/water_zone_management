export default (sequelize, DataTypes) => {
  const ContactUsModel = sequelize.define(
    'ContactUsModel',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      intrestedname: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      mobile: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      needhelpname: {
        type: DataTypes.STRING(200),
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'contact_us',
      timestamps: true,
    }
  );

  ContactUsModel.associate = () => {
    // Define associations here
  };

  return ContactUsModel;
};
