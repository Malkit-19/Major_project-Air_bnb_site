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
    // add a owner to listing before every listing
    initdata.data = initdata.data.map((obj)=> ({...obj, owner: "6a9920414757ca82ac5e0143" }));
    //insert the data
    await Listing.insertMany(initdata.data);
    console.log("data was inserted");
};

initdb();