const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const productRoutes = require("./routes/products");

const app = express();

// Enable CORS
app.use(cors());

// Parse JSON requests
app.use(express.json());

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/ecommerce")
  .then(() => {
    console.log("✅ MongoDB connected");
    // No need to call syncIndexes here
  })
  .catch(err => console.error("❌ MongoDB connection error:", err));

// Product routes
app.use("/products", productRoutes);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
