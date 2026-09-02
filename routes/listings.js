const express = require("express");
const wrapAsync = require("../utils/wrapAsync.js"); //require wrapaysnc class
const expressError = require("../utils/expressError.js"); //require custom express error
const {listingSchema} = require("../schema.js"); 
const Listing = require("../models/client_listing.js");

//router obj
const router = express.Router();

//validating the schema.js
const validatListing = (req, res, next) => {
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

router.get("/", wrapAsync(async(req, res, next)=>{
    const allList = await Listing.find({});
    res.render("./listings/index.ejs", {allList});
}));

//create new route
router.get("/new", (req, res)=>{
    res.render("./listings/new.ejs");
});

//call validateListing here - check 1st check the listing i.e schema validation then do rest of fns
router.post("/", validatListing, wrapAsync(async (req, res, next) => {
        let newlisting =  new Listing(req.body.listing);
        await newlisting.save();
        //define flash msg
        req.flash("success", "New Listing Created!");
        res.redirect("/listing");
}));

//edit route
router.get("/:id/edit", wrapAsync(async(req, res, next)=>{
    let {id} = req.params; //accessing the id
    const listing = await Listing.findById(id); //finding the list by id which is async error
     if(!listing){
        req.flash("error", "Listing does not exits!");
        return res.redirect("/listing");
    }
    res.render("./listings/edit.ejs", {listing});
}));


//show route
router.get("/:id", wrapAsync(async(req, res, next) => {
    let {id} = req.params; //accessing the id
    const listing = await Listing.findById(id).populate("reviews");; //finding the list by id
    if(!listing){
        req.flash("error", "Listing does not exits!");
        return res.redirect("/listing");
    }
    res.render("./listings/show.ejs", {listing});
}));

//update route
router.put("/:id", validatListing, wrapAsync(async(req, res, next)=>{
    let {id} = req.params;
    await Listing.findByIdAndUpdate(id, {...req.body.listing}); //deconstruct the listing obj
    req.flash("success", "Listing Updated!");
    res.redirect(`/listing/${id}`);
}));


//delete route
router.delete("/:id" , wrapAsync(async(req, res, next)=>{
    let {id} = req.params;
    let deleteList = await Listing.findByIdAndDelete(id);
    console.log(deleteList);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listing");
}));

module.exports = router;