import Order from "../models/Order.js";
import Product from "../models/Product.js";

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const PHONE_PATTERN = /^[+]?[\d\s()-]+$/;

const isValidMongoId = (value) =>
  typeof value === "string" && /^[0-9a-fA-F]{24}$/.test(value);

const isPositiveInteger = (value) =>
  typeof value === "number" &&
  Number.isSafeInteger(value) &&
  value > 0;

const isPlainObject = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value);

const hasOnlyFields = (value, allowedFields) =>
  Object.keys(value).every((field) => allowedFields.includes(field));

const validateShippingDetails = (shippingDetails) => {
  const errors = {};

  if (
    typeof shippingDetails?.fullName !== "string" ||
    shippingDetails.fullName.trim().length === 0
  ) {
    errors.fullName = "Full name is required.";
  }

  if (
    typeof shippingDetails?.email !== "string" ||
    shippingDetails.email.trim().length === 0
  ) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(shippingDetails.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (
    typeof shippingDetails?.phone !== "string" ||
    shippingDetails.phone.trim().length === 0
  ) {
    errors.phone = "Phone number is required.";
  } else {
    const phone = shippingDetails.phone.trim();
    const phoneDigits = phone.replace(/\D/g, "");

    if (
      !PHONE_PATTERN.test(phone) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      errors.phone = "Enter a valid phone number.";
    }
  }

  if (
    typeof shippingDetails?.address !== "string" ||
    shippingDetails.address.trim().length === 0
  ) {
    errors.address = "Complete address is required.";
  }

  return errors;
};

const toSafeOrder = (order) => {
  const orderObject =
    typeof order?.toObject === "function" ? order.toObject() : order;

  if (!isPlainObject(orderObject)) {
    return orderObject;
  }

  const safeOrder = { ...orderObject };
  delete safeOrder.__v;
  return safeOrder;
};

export const createOrder = async (req, res) => {
  if (
    req.body === null ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
  ) {
    return res.status(400).json({ message: "Order fields must be provided" });
  }

  const bodyFields = ["items", "shippingDetails", "paymentMethod"];
  if (
    !hasOnlyFields(req.body, bodyFields) ||
    Object.prototype.hasOwnProperty.call(req.body, "user") ||
    Object.prototype.hasOwnProperty.call(req.body, "userId")
  ) {
    return res.status(400).json({
      message: "Invalid order fields",
    });
  }

  const { items, shippingDetails, paymentMethod } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res
      .status(400)
      .json({ message: "Items must be a non-empty array" });
  }

  const productIds = [];
  const quantities = new Map();
  const duplicateProductIds = [];
  const seenProductIds = new Set();

  for (const item of items) {
    if (
      !isPlainObject(item) ||
      !hasOnlyFields(item, ["productId", "quantity"])
    ) {
      return res.status(400).json({
        message: "Each item must contain only productId and quantity",
      });
    }

    if (
      !isPositiveInteger(item.productId) ||
      !isPositiveInteger(item.quantity)
    ) {
      return res.status(400).json({
        message: "Product ids and quantities must be positive integers",
      });
    }

    if (seenProductIds.has(item.productId)) {
      duplicateProductIds.push(item.productId);
      continue;
    }

    seenProductIds.add(item.productId);
    productIds.push(item.productId);
    quantities.set(item.productId, item.quantity);
  }

  if (duplicateProductIds.length > 0) {
    return res.status(400).json({
      message: "Duplicate product ids are not allowed",
    });
  }

  if (
    !isPlainObject(shippingDetails) ||
    !hasOnlyFields(shippingDetails, [
      "fullName",
      "email",
      "phone",
      "address",
    ])
  ) {
    return res.status(400).json({
      message: "Invalid shipping details",
    });
  }

  const shippingErrors = validateShippingDetails(shippingDetails);
  if (Object.keys(shippingErrors).length > 0) {
    return res.status(400).json({
      message: "Invalid shipping details",
      errors: shippingErrors,
    });
  }

  if (paymentMethod !== "Cash on Delivery") {
    return res.status(400).json({
      message: "Only Cash on Delivery is accepted",
    });
  }

  if (!req.user || !isValidMongoId(req.user.userId)) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const products = await Product.find({
      id: { $in: productIds },
    })
      .select({ id: 1, name: 1, price: 1, _id: 0 })
      .lean();

    const productsById = new Map(
      products.map((product) => [product.id, product]),
    );
    const missingProductIds = productIds.filter(
      (productId) => !productsById.has(productId),
    );

    if (missingProductIds.length > 0) {
      return res.status(404).json({
        message: "One or more products were not found",
      });
    }

    const orderProducts = productIds.map((productId) => {
      const product = productsById.get(productId);
      const quantity = quantities.get(productId);
      const subtotal = product.price * quantity;

      return {
        productId,
        name: product.name,
        price: product.price,
        quantity,
        subtotal,
      };
    });

    const totalAmount = orderProducts.reduce(
      (total, product) => total + product.subtotal,
      0,
    );

    const order = await Order.create({
      user: req.user.userId,
      products: orderProducts,
      shippingDetails: {
        fullName: shippingDetails.fullName.trim(),
        email: shippingDetails.email.trim(),
        phone: shippingDetails.phone.trim(),
        address: shippingDetails.address.trim(),
      },
      paymentMethod: "Cash on Delivery",
      status: "Pending",
      totalAmount,
    });

    return res.status(201).json({
      message: "Order created successfully",
      order: toSafeOrder(order),
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid order data",
      });
    }

    console.error("Failed to create order.");
    return res.status(500).json({ message: "Failed to create order" });
  }
};

export const getMyOrders = async (req, res) => {
  if (!req.user || !isValidMongoId(req.user.userId)) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const orders = await Order.find({ user: req.user.userId })
      .sort({ createdAt: -1 })
      .select("-__v")
      .lean();

    return res.status(200).json(orders);
  } catch {
    console.error("Failed to fetch user orders.");
    return res.status(500).json({ message: "Failed to fetch orders" });
  }
};

export const getOrderById = async (req, res) => {
  const orderId = req.params.id;

  if (!isValidMongoId(orderId)) {
    return res.status(400).json({ message: "Invalid order id" });
  }

  if (!req.user || !isValidMongoId(req.user.userId)) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  try {
    const order = await Order.findById(orderId).select("-__v").lean();

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const isOwner = order.user.toString() === req.user.userId;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Order access denied" });
    }

    return res.status(200).json(order);
  } catch {
    console.error("Failed to fetch order.");
    return res.status(500).json({ message: "Failed to fetch order" });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .select("-__v")
      .lean();

    return res.status(200).json(orders);
  } catch {
    console.error("Failed to fetch all orders.");
    return res.status(500).json({ message: "Failed to fetch orders" });
  }
};

export const updateOrderStatus = async (req, res) => {
  const orderId = req.params.id;

  if (!isValidMongoId(orderId)) {
    return res.status(400).json({ message: "Invalid order id" });
  }

  if (
    req.body === null ||
    typeof req.body !== "object" ||
    Array.isArray(req.body) ||
    typeof req.body.status !== "string" ||
    !ORDER_STATUSES.includes(req.body.status)
  ) {
    return res.status(400).json({
      message: "A valid order status is required",
    });
  }

  try {
    const order = await Order.findByIdAndUpdate(
      orderId,
      { $set: { status: req.body.status } },
      {
        new: true,
        runValidators: true,
      },
    )
      .select("-__v")
      .lean();

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json(order);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    console.error("Failed to update order status.");
    return res.status(500).json({ message: "Failed to update order status" });
  }
};
