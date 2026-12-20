const User = require("../models/User");
const Property = require("../models/Property");
const Inquiry = require("../models/Inquiry");
const ContactMessage = require("../models/ContactMessage");
exports.dashboard = async (req, res, next) => {
  try {
    const [users, properties, inquiries, messages, recentProperties, recentInquiries] = await Promise.all([
      User.countDocuments(), Property.countDocuments(), Inquiry.countDocuments(), ContactMessage.countDocuments(),
      Property.find().populate("owner", "name email").sort({ createdAt: -1 }).limit(8),
      Inquiry.find().populate("property", "title").populate("sender", "name").sort({ createdAt: -1 }).limit(8)
    ]);
    res.json({ stats: { users, properties, inquiries, messages }, recentProperties, recentInquiries });
  } catch (error) { next(error); }
};
exports.users = async (req, res, next) => {
  try { res.json({ users: await User.find().select("-password").sort({ createdAt: -1 }) }); } catch (error) { next(error); }
};
exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    if (String(user._id) === String(req.user._id)) return res.status(400).json({ message: "You cannot change your own admin account here." });
    if (req.body.role && ["user","agent","admin"].includes(req.body.role)) user.role = req.body.role;
    if (typeof req.body.isActive === "boolean") user.isActive = req.body.isActive;
    await user.save(); res.json({ user });
  } catch (error) { next(error); }
};
exports.properties = async (req, res, next) => {
  try { res.json({ properties: await Property.find().populate("owner", "name email").sort({ createdAt: -1 }) }); } catch (error) { next(error); }
};
exports.updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!property) return res.status(404).json({ message: "Property not found." });
    res.json({ property });
  } catch (error) { next(error); }
};
exports.inquiries = async (req, res, next) => {
  try { res.json({ inquiries: await Inquiry.find().populate("property", "title").populate("sender", "name email").populate("recipient", "name email").sort({ createdAt: -1 }) }); } catch (error) { next(error); }
};
exports.messages = async (req, res, next) => {
  try { res.json({ messages: await ContactMessage.find().sort({ createdAt: -1 }) }); } catch (error) { next(error); }
};
