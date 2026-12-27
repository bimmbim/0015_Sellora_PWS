const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config");
module.exports = (req, res, next) => {
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer "))
    return res
      .status(401)
      .json({ success: false, message: "Token tidak ditemukan" });
  try {
    req.user = jwt.verify(h.slice(7), jwtSecret);
    next();
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Token tidak valid atau kadaluarsa" });
  }
};
module.exports.owner = (req, res, next) =>
  req.user.role === "owner"
    ? next()
    : res
        .status(403)
        .json({ success: false, message: "Anda tidak memiliki akses" });
