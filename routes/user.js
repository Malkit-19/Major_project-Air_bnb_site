const express = require("express");
const passport = require("passport");
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const {saveRedirectUrl}= require("../middleware.js");
const router = express.Router();
const userController = require("../controllers/users.js");

// ================= SIGNUP =================
router.route("/signup")
// render form
.get(userController.rendersignup)
// create user
.post(wrapAsync(userController.signup));

// ================= LOGIN =================

router.route("/login")
// render form
.get(userController.renderlogin)
.post(
    saveRedirectUrl,
    //middleware
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true
    }),
    userController.login
);

//logout
router.get("/logout", userController.logout);

module.exports = router;