import Joi from "joi";

export const addFavouriteSchema = Joi.object({
    listingId: Joi.number()
        .integer()
        .positive()
        .required()
});

export const favouriteParamsSchema = Joi.object({
    productId: Joi.number()
        .integer()
        .positive()
        .required()
});