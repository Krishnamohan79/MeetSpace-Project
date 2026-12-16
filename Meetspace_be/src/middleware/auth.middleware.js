
import jwt from "jsonwebtoken";

// Authentication Middleware
export const authenticateToken = (req, res, next) => {
  try {
    // 1. Get Authorization header
    const authHeader = req.headers.authorization;

    // 2. Check whether token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Token is required."
      });
    }

    // 3. Extract token
    const token = authHeader.split(" ")[1];

    // 4. Check JWT secret
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "JWT secret is not configured"
      });
    }

    // 5. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 6. Store authenticated user details
    req.user = {
      userId: Number(decoded.sub),
      employeeId: Number(decoded.employeeId),
      roles: decoded.roles || [],
      permissions: decoded.permissions || []
    };

    // 7. Continue to next middleware/controller
    next();

  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired. Please login again."
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token"
      });
    }

    next(error);
  }
};
