const mongoose = require("mongoose");
const Product = require("./models/product");

mongoose.connect("mongodb://127.0.0.1:27017/ecommerce");

const products = [
    { name: "Phone X", description: "Latest phone", category: "electronics", price: 700, popularity: 100 },
    { name: "Laptop Z", description: "High performance", category: "electronics", price: 1200, popularity: 50 },
    { name: "Shoes Y", description: "Comfortable shoes", category: "fashion", price: 80, popularity: 70 }
];

Product.insertMany(products).then(() => {
    console.log("Products added");
    mongoose.connection.close();
});
