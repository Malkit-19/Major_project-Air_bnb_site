const { response } = require("express");
const Listing = require("../models/client_listing.js")
//require mapbox sdk
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding")
const maptoken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({accessToken: maptoken})

// index route
module.exports.index = async(req, res, next)=>{
    const allList = await Listing.find({});
    res.render("./listings/index.ejs", {allList});
}

// new
module.exports.new = (req, res)=>{
    res.render("./listings/new.ejs");
};

//create
module.exports.create = async (req, res, next) => {

        //basic code for geocoding
        let coordinate = await geocodingClient.forwardGeocode({
            //set coordinate for req.location (user entering);
            query: req.body.listing.location,
            limit: 1,
        })
        .send();

        //extract from file
        let url = req.file.path;
        let filename = req.file.filename;

        let newlisting =  new Listing(req.body.listing);
        // store a owner to uer.id only. passport use req.user to store the curr uesr
        newlisting.owner = req.user._id;

        //add url and name to new listing
        newlisting.image = {url, filename};
        // store coordinate
        newlisting.geometry = coordinate.body.features[0].geometry;
        await newlisting.save();
        //define flash msg
        req.flash("success", "New Listing Created!");
        res.redirect("/listing");
};

// show
module.exports.show = async(req, res, next) => {
    let {id} = req.params; //accessing the id
    const listing = await Listing.findById(id).populate({path: "reviews", populate:{path: "author"}}).populate("owner"); //finding the list by id
    if(!listing){
        req.flash("error", "Listing does not exits!");
        return res.redirect("/listing");
    }
    console.log(listing);
    res.render("./listings/show.ejs", {listing});
};

//edit
module.exports.edit = async(req, res, next)=>{
    let {id} = req.params; //accessing the id
    const listing = await Listing.findById(id); //finding the list by id which is async error
     if(!listing){
        req.flash("error", "Listing does not exits!");
        return res.redirect("/listing");
    }

    //decrease the image px to preview it edit.ejs
    let ogimg = listing.image.url;
    ogimg = ogimg.replace("/upload", "/upload/w_150");

    res.render("./listings/edit.ejs", {listing, ogimg});
};

//update
module.exports.update =async(req, res, next)=>{
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing}); //deconstruct the listing obj

    //check if new image uploaded or not if yes then save it elses keep the unedited image
    if(typeof req.file !== "undefined"){
        //extract from file
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url, filename};
        //save updated file
        await listing.save();
    }
    
    req.flash("success", "Listing Updated!");
    res.redirect(`/listing/${id}`);
};

//delete
module.exports.delete = async(req, res, next)=>{
    let {id} = req.params;
    let deleteList = await Listing.findByIdAndDelete(id);
    console.log(deleteList);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listing");
};