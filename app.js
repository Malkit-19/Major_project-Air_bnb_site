//requiring credentails...
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const port = 8080;
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate"); //help to create template for css
const wrapAsync = require("./utils/wrapAsync.js"); //require wrapaysnc class
const expressError = require("./utils/expressError.js"); //require custom express error
const {listingSchema} = require("./schema.js"); 

//setting view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true})); // to parse the data coming from user
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

const validatListing = (req, res, next) => {
//validate the listing schema
    let {error} = listingSchema.validate(req.body);
    //extract error msg from details obj then join using comma
    let errmsg = error.details.map((el)=> el.message.join(","));
    if(error){
        throw new expressError(404, errmsg);
    }else{
        next();
    }
}

//requiring model -> listing.js
const Listing = require("./models/1st_listing.js");

//connecting to db
main().then(()=>{
    console.log("connected to db");
})
.catch((err)=>{
    console.log(err);
});

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}

//basic api
app.get("/", (req, res)=>{
    res.send("Working");
});

app.get("/listings", wrapAsync(async(req, res, next)=>{
    const allList = await Listing.find({});
    res.render("./listings/index.ejs", {allList});
}));

//create new route
app.get("/listings/new", (req, res)=>{
    res.render("./listings/new.ejs");
});

//call validateListing here - check 1st check the listing i.e schema validation then do rest of fns
app.post("/listings", validatListing, wrapAsync(async (req, res, next) => {
        let newlisting =  new Listing(req.body.listing);
        await newlisting.save();
        res.redirect("/listings");
}));

//edit route
app.get("/listings/:id/edit", wrapAsync(async(req, res, next)=>{
    let {id} = req.params; //accessing the id
    const listing = await Listing.findById(id); //finding the list by id which is async error
    res.render("./listings/edit.ejs", {listing});
}));

//update route
app.put("/listings/:id", validatListing, wrapAsync(async(req, res, next)=>{
    let {id} = req.params;
    await Listing.findByIdAndUpdate(id, {...req.body.listing}); //deconstruct the listing obj
    res.redirect(`/listing/${id}`);
}));

//show route
app.get("/listing/:id", wrapAsync(async(req, res, next) => {
    let {id} = req.params; //accessing the id
    const listing = await Listing.findById(id); //finding the list by id
    res.render("./listings/show.ejs", {listing});
}));

//delete route
app.delete("/listings/:id" , wrapAsync(async(req, res, next)=>{
    let {id} = req.params;
    let deleteList = await Listing.findByIdAndDelete(id);
    console.log(deleteList);
    res.redirect("/listings");
}));




// app.get("/testlisting", async(req, res)=>{
//     let sampleListing = new Listing({
//         title: "My new villa",
//         desc: "Near the beach",
//         price: 1200,
//         location: "Goa",
//         country: "India",
//     });

//     await sampleListing.save();
//     console.log("Sample was saved");
//     res.send("Success");
// })


//difine middleware in app.js then use try catch block for get request- it is done to handle error coming from database
app.all("/*splat", (req, res, next) =>{
    next(new expressError(404, "Page Not Found!"));
});
//* means match with above req if get req is valid then route else throw new expresserror as next()

app.use((err, req, res, next)=>{
    //express error
    let {statusCode=500, message="Something went Wrong!"} = err;
    res.status(statusCode).res.render("./listings/error.ejs", {err});
    // res.status(statusCode).send(message);
});

//connect to localhost 8080
app.listen(port, ()=>{
    console.log("Server listening to port:", port);
});