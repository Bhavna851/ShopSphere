import Order from "../models/Order.js";
import User from "../models/User.js";

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalOrders,
      totalCustomers,
      deliveredValueResult,
      statusResult,
    ] = await Promise.all([
      Order.countDocuments({}),
      User.countDocuments({ role: "user" }),
      Order.aggregate([
        { $match: { status: "Delivered" } },
        {
          $group: {
            _id: null,
            deliveredOrderValue: { $sum: "$totalAmount" },
          },
        },
      ]),
      Order.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const statusCounts = {
      Pending: 0,
      Processing: 0,
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
    };

    statusResult.forEach((result) => {
      if (ORDER_STATUSES.includes(result._id)) {
        statusCounts[result._id] = result.count;
      }
    });

    return res.status(200).json({
      totalOrders,
      totalCustomers,
      deliveredOrderValue:
        deliveredValueResult[0]?.deliveredOrderValue ?? 0,
      statusCounts,
    });
  } catch {
    console.error("Failed to fetch dashboard statistics.");
    return res.status(500).json({
      message: "Failed to fetch dashboard statistics",
    });
  }
};
