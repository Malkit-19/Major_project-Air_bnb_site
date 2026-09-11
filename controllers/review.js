const Listing = require("../models/client_listing.js")
const Review = require("../models/review.js")

//create review
module.exports.createReview = async(req, res)=>{
    // extract id by body
    let listing = await Listing.findById(req.params.id);
    // extract new rev from the body
    let newreview = new Review(req.body.review);

    //assign the author
    newreview.author = req.user._id;
    console.log(newreview);
    //add listing to reviews arr
    listing.reviews.push(newreview);

    await newreview.save();
    await listing.save();
    req.flash("success", "New Review Created!");
    // redirect to show page
    res.redirect(`/listing/${listing._id}`);
};

module.exports.deleteReview = async(req, res)=>{
    let {id, reviewId} = req.params;

    //deleting the review from db which is in arr form in listing model
    // $pull is mongo operator to matach the val from the array list
    await Listing.findByIdAndUpdate(id, {$pull: {reviews: reviewId}});
    await Review.findByIdAndDelete(reviewId); //del reveiw
    req.flash("success", "Review Deleted!");
    res.redirect(`/listing/${id}`);
};