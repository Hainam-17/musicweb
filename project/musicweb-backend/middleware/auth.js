// middleware/auth.js
const jwt = require("jsonwebtoken");

// Middleware xác thực JWT (user phải đăng nhập)
const authMiddleware = (req, res, next) => {
  try {
    // 🔥 QUAN TRỌNG: Bỏ qua OPTIONS requests (preflight CORS)
    if (req.method === 'OPTIONS') {
      console.log('🔄 Auth Middleware: Skipping OPTIONS preflight request');
      return next();
    }

    const authHeader = req.headers["authorization"];
    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }

    // Token có dạng: Bearer <token>
    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Invalid token format" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ Lưu cả id và role vào req.user
    req.user = {
      id: decoded.id,
      role: decoded.role || 'user', // Mặc định role là 'user' nếu không có
    };

    console.log('🔐 Auth Middleware - User authenticated:', req.user);
    next();
  } catch (err) {
    console.error('🔐 Auth Middleware - Error:', err.message);
    return res.status(401).json({ message: "Unauthorized: " + err.message });
  }
};

// Middleware kiểm tra quyền admin
const adminMiddleware = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res.status(403).json({ message: "Forbidden: admin only" });
};

module.exports = { authMiddleware, adminMiddleware };