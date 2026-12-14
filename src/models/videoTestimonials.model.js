export default (sequelize, DataTypes) => {
  const VideoTestimonialModel = sequelize.define(
    'VideoTestimonialModel',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      videoname: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      videourl: {
        type: DataTypes.STRING(500),
        allowNull: false,
      },
    },
    {
      tableName: 'video_testimonials',
      timestamps: true,
    }
  );

  VideoTestimonialModel.associate = () => {
    // Define associations here
  };

  return VideoTestimonialModel;
};
