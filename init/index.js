const mongoose = require("mongoose");
const initdata = require("./data.js");
const Listing = require("../models/client_listing.js");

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

//inserting the data 
const initdb = async () =>{
    //cleanging the rand data
    await Listing.deleteMany({});

    //insert the data
    await Listing.insertMany(initdata.data);
    console.log("data was inserted");
};

initdb();