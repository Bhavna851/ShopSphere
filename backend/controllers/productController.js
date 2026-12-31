import Product from "../models/Product.js";

export const getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .sort({ id: 1 })
      .select({
        id: 1,
        name: 1,
        price: 1,
        rating: 1,
        category: 1,
        description: 1,
        image: 1,
        _id: 0,
      })
      .lean();

    res.status(200).json(products);
  } catch {
    console.error("Failed to fetch products from MongoDB.");
    res.status(500).json({ message: "Failed to fetch products" });
  }
};

export const getProductById = async (req, res) => {
  const productId = Number(req.params.id);

  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return res.status(400).json({ message: "Invalid product id" });
  }

  try {
    const product = await Product.findOne({ id: productId })
      .select({
        id: 1,
        name: 1,
        price: 1,
        rating: 1,
        category: 1,
        description: 1,
        image: 1,
        _id: 0,
      })
      .lean();

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json(product);
  } catch {
    console.error("Failed to fetch product from MongoDB.");
    return res.status(500).json({ message: "Failed to fetch product" });
  }
};

export const createProduct = async (req, res) => {
  const requiredFields = [
    "id",
    "name",
    "price",
    "rating",
    "category",
    "description",
    "image",
  ];
  const missingFields = requiredFields.filter(
    (field) => req.body?.[field] === undefined || req.body[field] === null,
  );

  if (missingFields.length > 0) {
    return res.status(400).json({
      message: "Missing required product fields",
      fields: missingFields,
    });
  }

  const { id, name, price, rating, category, description, image } = req.body;

  if (typeof id !== "number" || !Number.isFinite(id)) {
    return res.status(400).json({ message: "Product id must be a number" });
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    return res
      .status(400)
      .json({ message: "Product price must be a non-negative number" });
  }

  if (
    typeof rating !== "number" ||
    !Number.isFinite(rating) ||
    rating < 0 ||
    rating > 5
  ) {
    return res
      .status(400)
      .json({ message: "Product rating must be a number between 0 and 5" });
  }

  try {
    const existingProduct = await Product.exists({ id });
    if (existingProduct) {
      return res
        .status(409)
        .json({ message: "A product with this id already exists" });
    }

    const product = await Product.create({
      id,
      name,
      price,
      rating,
      category,
      description,
      image,
    });

    return res.status(201).json(product);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: "A product with this id already exists" });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid product data",
        errors: error.errors
          ? Object.fromEntries(
              Object.entries(error.errors).map(([field, validationError]) => [
                field,
                validationError.message,
              ]),
            )
          : { [error.path]: error.message },
      });
    }

    console.error("Failed to create product.");
    return res.status(500).json({ message: "Failed to create product" });
  }
};

export const updateProduct = async (req, res) => {
  const productId = Number(req.params.id);
  if (!req.params.id.trim() || !Number.isFinite(productId)) {
    return res.status(400).json({ message: "Product id must be a number" });
  }

  if (
    req.body === null ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
  ) {
    return res.status(400).json({ message: "Product fields must be provided" });
  }

  const updatableFields = [
    "name",
    "price",
    "rating",
    "category",
    "description",
    "image",
  ];
  const updates = Object.fromEntries(
    updatableFields
      .filter((field) => Object.prototype.hasOwnProperty.call(req.body, field))
      .map((field) => [field, req.body[field]]),
  );

  try {
    const product = await Product.findOne({ id: productId });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (Object.keys(updates).length === 0) {
      return res
        .status(400)
        .json({ message: "At least one updatable product field is required" });
    }

    product.set(updates);
    const updatedProduct = await product.save();

    return res.status(200).json(updatedProduct);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid product data",
        errors: error.errors
          ? Object.fromEntries(
              Object.entries(error.errors).map(([field, validationError]) => [
                field,
                validationError.message,
              ]),
            )
          : { [error.path]: error.message },
      });
    }

    console.error("Failed to update product.");
    return res.status(500).json({ message: "Failed to update product" });
  }
};

export const deleteProduct = async (req, res) => {
  const productId = Number(req.params.id);
  if (!req.params.id.trim() || !Number.isFinite(productId)) {
    return res.status(400).json({ message: "Product id must be a number" });
  }

  try {
    const deletedProduct = await Product.findOneAndDelete({ id: productId });
    if (!deletedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({ message: "Product deleted successfully" });
  } catch {
    console.error("Failed to delete product.");
    return res.status(500).json({ message: "Failed to delete product" });
  }
};
