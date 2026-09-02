const express = require("express");
const passport = require("passport");

const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");

const router = express.Router();

// ================= SIGNUP =================

router.get("/signup", (req, res) => {
    res.render("users/signup.ejs");
});

router.post("/signup", wrapAsync(async (req, res) => {
    try {
        let { username, email, password } = req.body;

        // Create new user
        const newUser = new User({
            email,
            username
        });

        // Passport-local-mongoose register()
        const registerUser = await User.register(newUser, password);

        req.flash("success", "User was registered successfully!");
        res.redirect("/listing");

    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
}));

// ================= LOGIN =================

router.get("/login", (req, res) => {
    res.render("users/login.ejs");
});

router.post(
    "/login",
    //middleware
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true
    }),
    async (req, res) => {
        req.flash("success","Logged in to WanderLust");
        res.redirect("/listing");
    }
);

module.exports = router;