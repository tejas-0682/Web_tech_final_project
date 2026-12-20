const bcrypt = require("bcryptjs");
const User = require("../models/User");
const createToken = require("../utils/token");

function userPayload(user) {
  return { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role };
}
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: "An account with this email already exists." });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), phone });
    res.status(201).json({ token: createToken(user._id), user: userPayload(user) });
  } catch (error) { next(error); }
};
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase() }).select("+password");
    if (!user || !user.isActive || !(await bcrypt.compare(password || "", user.password))) return res.status(401).json({ message: "Email or password is incorrect." });
    res.json({ token: createToken(user._id), user: userPayload(user) });
  } catch (error) { next(error); }
};
exports.me = async (req, res) => res.json({ user: userPayload(req.user) });
