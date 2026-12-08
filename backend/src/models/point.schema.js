import mongoose from "mongoose";

const pointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
    },

    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator(coordinates) {
          if (coordinates.length !== 2) {
            return false;
          }

          const [longitude, latitude] = coordinates;

          return (
            coordinates.every(Number.isFinite) &&
            longitude >= -180 &&
            longitude <= 180 &&
            latitude >= -90 &&
            latitude <= 90
          );
        },
        message: "Les coordonnées géographiques sont invalides",
      },
    },
  },
  { _id: false }
);

export default pointSchema;