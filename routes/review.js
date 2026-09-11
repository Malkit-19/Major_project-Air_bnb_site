const express = require("express");
const wrapAsync = require("../utils/wrapAsync.js"); //require wrapaysnc class
const expressError = require("../utils/expressError.js"); //require custom express error
const {reviewSchema} = require("../schema.js"); 
const Review = require("../models/review.js");
const Listing = require("../models/client_listing.js");
const {validateReview, isLoggedIn, isReviewAuthor} = require("../middleware.js");
const reviewController = require("../controllers/review.js");
//router obj
const router = express.Router({mergeParams: true}); //mergeparams is used to merge parent route from app.js to child route from another folder

//post route
router.post("/", isLoggedIn, validateReview,  wrapAsync(reviewController.createReview));

//delete review
router.delete("/:reviewId", isLoggedIn, isReviewAuthor, wrapAsync(reviewController.deleteReview));

module.exports = router;