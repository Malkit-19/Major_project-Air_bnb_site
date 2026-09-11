const dns = require("dns");

dns.setServers([
    "8.8.8.8",
    "1.1.1.1"
]);
// the above code is because of dns error coming

//require dotenv file
require("dotenv").config();

//requiring credentails...
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const port = process.env.PORT || 8080;
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate"); //help to create template for css
const expressError = require("./utils/expressError.js"); //require custom express error
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");
const passport = require("passport");
const localStrategy = require("passport-local");
//user model
const User = require("./models/user.js");

//requring listing.js restructed version
const listingsRouter = require("./routes/listings.js");
const reviewsRouter = require("./routes/review.js")
const userRouter = require("./routes/user.js");

//setting view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true})); // to parse the data coming from user
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

const dburl = process.env.ATLASDB_URL;//atlas url from env file

if (!dburl) {
    throw new Error("ATLASDB_URL is missing from environment variables");
}

// using connect-mongo
const store = MongoStore.create({
    mongoUrl: dburl,
    // info to be delete after this below seconds
    touchAfter: 24* 3600,
});

//to know from where the error is generated in mongosession
store.on("error", (err)=>{
    console.log("Error is session", err);
})

//define session 
const sessionopt = {
    store, //pasing the mongostore
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    //add cookie opt
    cookie:{
        //set cookie expiry date: add date.now() + day in week * hr in day * min in hr * sec in min * milisec in each sec
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true, 
    },
};


// call sessionoptf
app.use(session(sessionopt));
//adding flash msg. add before defining the routes
app.use(flash());

//passport implementation always need session
app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));

// for passport session support
passport.serializeUser(User.serializeUser()); 
passport.deserializeUser(User.deserializeUser());

//adding middleware for flash
app.use((req, res, next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    // store curr user info
    res.locals.curruser = req.user;
    next();
});

//using the listings.js in routes
app.use("/listing", listingsRouter);
app.use("/listing/:id/reviews", reviewsRouter);
app.use("/", userRouter);

//home route
app.get("/", (req, res)=>{
    res.redirect("/listing");
});

//connecting to db
main().then(()=>{
    console.log("connected to db");
    
    //connect to localhost 8080
    app.listen(port, ()=>{
        console.log("Server listening to port:", port);
    });
})
.catch((err)=>{
    console.log("MongoDB connection error:", err);
});

async function main() {
    await mongoose.connect(dburl);
}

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
    res.status(statusCode).render("./listings/error.ejs", {err});
    // res.status(statusCode).send(message);
});