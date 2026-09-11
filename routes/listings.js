const express = require("express");
const wrapAsync = require("../utils/wrapAsync.js"); //require wrapaysnc class
const expressError = require("../utils/expressError.js"); //require custom express error
const {listingSchema} = require("../schema.js"); 
const Listing = require("../models/client_listing.js");
const {validatListing, isLoggedIn, isOwner} = require("../middleware.js");
//router obj
const router = express.Router();
// require controller for listing
const listingController = require("../controllers/listings.js");
//require multer for parsing multiformr
const multer = require("multer");
//require storage
const {storage} = require("../cloudConfig.js");
//initialize
const upload = multer({ storage });



// make router.route to combine similar path req
router.route("/")
//create new route
.get(wrapAsync(listingController.index))
//call validateListing here - check 1st check the listing i.e schema validation then do rest of fns
.post(isLoggedIn, upload.single('listing[image]'), validatListing ,wrapAsync(listingController.create));


//create new route
router.get("/new", isLoggedIn, listingController.new);


router.route("/:id")
//show route
.get(wrapAsync(listingController.show))
//update route
.put(isLoggedIn, isOwner, upload.single('listing[image]'), validatListing, wrapAsync(listingController.update))
//delete route
.delete(isLoggedIn, isOwner,  wrapAsync(listingController.delete));


//edit route
router.get("/:id/edit", isLoggedIn, isOwner,  wrapAsync(listingController.edit));

module.exports = router;