const Listing = require("./models/client_listing");
const {listingSchema} = require("./schema.js"); 
const Review = require("./models/review");
const expressError = require("./utils/expressError.js"); //require custom express error
const {reviewSchema} = require("./schema.js"); 

//validating the schema.js
module.exports.validatListing = (req, res, next) => {
//validate the listing schema
    let {error} = listingSchema.validate(req.body);
    //extract error msg from details obj then join using comma
    if(error){
        let errmsg = error.details.map((el)=> el.message).join(",");
        throw new expressError(404, errmsg);
    }else{
        next();
    }
};

// validatereview
module.exports.validateReview = (req, res, next) => {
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

// to check if user is loggedin and session is on
module.exports.isLoggedIn = (req, res, next) => {

    if (!req.isAuthenticated()) {

        // Save the URL the user originally wanted
        req.session.redirectUrl = req.originalUrl;

        req.flash(
            "error",
            "You must be logged in to create a listing"
        );

        return res.redirect("/login");
    }

    next();
};


// Save redirect URL before Passport login
module.exports.saveRedirectUrl = (req, res, next) => {

    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }

    next();
};

// to check the owner of listing
module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;

    // Find the listing
    let listing = await Listing.findById(id);

    // Check if current user is the owner
    if (!listing.owner.equals(res.locals.curruser._id)) {
        req.flash("error", "You don't have permission to edit");
        return res.redirect(`/listing/${id}`);
    }

    next();
};

// to check the review created by
module.exports.isReviewAuthor = async (req, res, next) => {
    let { id, reviewId } = req.params;

    // Find the listing
    let review = await Review.findById(reviewId);

    // Check if current user is the owner
    if (!review.author.equals(res.locals.curruser._id)) {
        req.flash("error", "You did not create is reveiw");
        return res.redirect(`/listing/${id}`);
    }

    next();
};