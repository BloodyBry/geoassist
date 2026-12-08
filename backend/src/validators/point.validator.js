import Joi from "joi";

const geoPointSchema = Joi.object({
  type: Joi.string().valid("Point").required(),

  coordinates: Joi.array()
    .ordered(
      Joi.number().min(-180).max(180).required(),
      Joi.number().min(-90).max(90).required()
    )
    .length(2)
    .required(),
}).strict();

export default geoPointSchema;