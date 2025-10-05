const express = require("express");
const router = express.Router();
const Product = require("../models/product");

// GET /products
router.get("/", async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            sortBy = "createdAt",
            sortOrder = "desc",
            category,
            minPrice,
            maxPrice,
            search,
            vendorId
        } = req.query;

        const query = {};

        if (category && category.trim() !== "") query.category = category.trim();
        if (vendorId && vendorId.trim() !== "") query.vendorId = vendorId.trim();

        if (minPrice && !isNaN(minPrice) || maxPrice && !isNaN(maxPrice)) {
            query.price = {};
            if (minPrice && !isNaN(minPrice)) query.price.$gte = Number(minPrice);
            if (maxPrice && !isNaN(maxPrice)) query.price.$lte = Number(maxPrice);
        }

        if (search && search.trim() !== "") {
            query.$text = { $search: search.trim() };
        }

        const sortOptions = {};
        if (search) {
            sortOptions.score = { $meta: "textScore" };
        }
        sortOptions[sortBy] = sortOrder === "asc" ? 1 : -1;

        const products = await Product.find(query, search ? { score: { $meta: "textScore" } } : {})
            .sort(sortOptions)
            .skip((page - 1) * limit)
            .limit(Number(limit));

        const total = await Product.countDocuments(query);

        res.json({
            success: true,
            data: {
                products,
                pagination: {
                    total,
                    page: Number(page),
                    limit: Number(limit),
                    totalPages: Math.ceil(total / limit)
                },
                filters: { category, minPrice, maxPrice, search, vendorId }
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
});

// GET /products/categories
router.get("/categories", async (req, res) => {
    try {
        const categories = await Product.aggregate([
            { $group: { _id: "$category", count: { $sum: 1 } } }
        ]);
        res.json({ success: true, data: { categories } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
});

module.exports = router;
