const express = require("express");
const router = express.Router();
const Product = require("../models/product");

// GET /products
router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 6,
      category,
      minPrice,
      maxPrice,
      sortBy = "createdAt",
      sortOrder = "desc",
      search
    } = req.query;

    const filter = {};

    // 🔍 Handle search
    if (search) {
      filter.$text = { $search: search };
    }

    // 🏷 Category filter
    if (category) {
      filter.category = category;
    }

    // 💰 Price range
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // 📦 Pagination
    const skip = (page - 1) * limit;

    // 🧭 Sorting
    const sortOptions = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

    const totalProducts = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));

    const totalPages = Math.ceil(totalProducts / limit);

    res.json({
      success: true,
      data: {
        products,
        pagination: { totalPages, currentPage: Number(page) }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

module.exports = router;
