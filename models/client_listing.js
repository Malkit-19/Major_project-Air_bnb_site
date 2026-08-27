const mongoose = require("mongoose");
const Schema = mongoose.Schema;

//creating the schema of 1st model
const listingSchema = new Schema({
    title: {
        type: String, 
        required: true,
    },
    description: {
        type: String,
    },
    image: {
        filename: {
            type: String
        },
        url: {
            type: String
        }
    },
    price: {
        type: Number,
    },
    location: {
        type: String,
    },
    country: {
        type: String,
    },
});

//creating the model
const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
