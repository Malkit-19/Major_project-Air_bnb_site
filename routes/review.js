const express = require("express");
const wrapAsync = require("../utils/wrapAsync.js"); //require wrapaysnc class
const expressError = require("../utils/expressError.js"); //require custom express error
const {reviewSchema} = require("../schema.js"); 
const Review = require("../models/review.js");
const Listing = require("../models/client_listing.js");


//router obj
const router = express.Router({mergeParams: true}); //mergeparams is used to merge parent route from app.js to child route from another folder

const validateReview = (req, res, next) => {
//validate the listing schema
    let {error} = reviewSchema.validate(req.body);
    //extract error msg from details obj then join using comma
    if(error){
        let errmsg = error.details.map((el)=> el.message).join(",");
        throw new expressError(404, errmsg);
    }else{
        next();
    }
};

//route for review form

//post route
router.post("/", validateReview,  wrapAsync(async(req, res)=>{
    // extract id by body
    let listing = await Listing.findById(req.params.id);
    // extract new rev from the body
    let newreview = new Review(req.body.review);
    //add listing to reviews arr
    listing.reviews.push(newreview);

    await newreview.save();
    await listing.save();
    req.flash("success", "New Review Created!");
    // redirect to show page
    res.redirect(`/listing/${listing._id}`);
}));

//delete review
router.delete("/:reviewId", wrapAsync(async(req, res)=>{
    let {id, reviewId} = req.params;

    //deleting the review from db which is in arr form in listing model
    // $pull is mongo operator to matach the val from the array list
    await Listing.findByIdAndUpdate(id, {$pull: {reviews: reviewId}});
    await Review.findByIdAndDelete(reviewId); //del reveiw
    req.flash("success", "Review Deleted!");
    res.redirect(`/listing/${id}`);
}));

module.exports = router;