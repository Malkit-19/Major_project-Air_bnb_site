//requiring credentails...
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const port = 8080;
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate"); //help to create template for css
const expressError = require("./utils/expressError.js"); //require custom express error
const session = require("express-session");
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

//define session 
const sessionopt = {
    secret: "mysupersecretcode",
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
    next();
});

//using the listings.js in routes
app.use("/listing", listingsRouter);
app.use("/listing/:id/reviews", reviewsRouter);
app.use("/", userRouter);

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

//connect to localhost 8080
app.listen(port, ()=>{
    console.log("Server listening to port:", port);
});