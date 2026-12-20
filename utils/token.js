const jwt = require("jsonwebtoken");
function createToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
}
module.exports = createToken;
