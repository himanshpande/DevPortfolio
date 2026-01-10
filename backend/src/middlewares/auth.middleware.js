const jwt = require("jsonwebtoken")
const User = require("../models/User")

const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      })
    }

    const token = authHeader.split(" ")[1]

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key-change-in-production")

    // Get user from token
    const user = await User.findById(decoded.userId).select("-password")
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      })
    }

    // Attach user to request
    req.userId = user._id
    req.user = user
    next()
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    })
  }
}

module.exports = { authenticate }
