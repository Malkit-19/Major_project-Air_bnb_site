const User = require("../models/user.js")


module.exports.rendersignup = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.signup= async (req, res) => {
    try {
        let { username, email, password } = req.body;

        // Create new user
        const newUser = new User({
            email,
            username
        });

        // Passport-local-mongoose register()
        const registerUser = await User.register(newUser, password);
        //login automatically when register
        req.login(registerUser, (err)=>{
            if(err){
                return next(err);
            }
            req.flash("success", "Welcome to WanderLust!");
            res.redirect("/listing");
        })
    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
};

module.exports.renderlogin = (req, res) => {
    res.render("users/login.ejs");
};

module.exports.login = async (req, res) => {
        req.flash("success","Logged in to WanderLust");
        // either save redirecturl else go to /listing
        const redirectUrl = res.locals.redirectUrl || "/listing";
        //call the original routes being called
        return res.redirect(redirectUrl);
};

module.exports.logout = (req, res, next)=>{
    // .logout method in passport
    req.logout((err) =>{
        if(err){
            next(err);
        }
        req.flash("success", "You successfully logged out");
        return res.redirect("/listing");
    })
}