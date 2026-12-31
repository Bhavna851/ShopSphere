import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  const authorizationHeader = req.headers.authorization;

  if (typeof authorizationHeader !== "string") {
    return res.status(401).json({ message: "Authentication required" });
  }

  const bearerMatch = authorizationHeader.match(/^Bearer\s+(\S+)$/i);
  if (!bearerMatch) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error("Authentication service configuration error.");
    return res
      .status(500)
      .json({ message: "Authentication service unavailable" });
  }

  try {
    const decoded = jwt.verify(bearerMatch[1], jwtSecret);

    if (
      decoded === null ||
      typeof decoded !== "object" ||
      Array.isArray(decoded) ||
      typeof decoded.userId !== "string" ||
      decoded.userId.length === 0 ||
      typeof decoded.role !== "string" ||
      decoded.role.length === 0
    ) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }

  return next();
};
