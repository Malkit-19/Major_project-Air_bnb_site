const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review  = require("./review.js");
const { required } = require("joi");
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
        // make change in schema for cloud saving
        url: {
            type: String
        },
        filename: {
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

    //adding review as a one to many relo to listing scehma
    reviews: [
        {
            type: Schema.Types.ObjectId, //extract obj
            ref: "Review",
        },
    ],
    // owner prop refer user schema
    owner:{
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    //storing coodinates
    geometry:{
        type: {
            type: String,
            enum: ['Point'],
            required: true,
        },
        coordinates:{
            type: [Number],
            required: true,
        }
    }
});

// mongo post middleware 
listingSchema.post("findOneAndDelete", async (listing)=>{
    if(listing){
        await Review.deleteMany({_id: {$in: listing.reviews}});
    }
});

//creating the model
const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
