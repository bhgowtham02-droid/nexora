
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const pendingAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Temporary authentication token is required."
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.purpose !== "webauthn_pending") {
      return res.status(403).json({
        success: false,
        message: "This token cannot be used for passkey verification."
      });
    }

    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User not found or account inactive."
      });
    }

    req.user = user;
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Temporary login session is invalid or expired."
    });
  }
};

module.exports = pendingAuth;
