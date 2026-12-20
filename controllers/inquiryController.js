const Inquiry = require("../models/Inquiry");
const Property = require("../models/Property");
exports.create = async (req, res, next) => {
  try {
    const property = await Property.findById(req.body.property);
    if (!property || property.status !== "active") return res.status(404).json({ message: "Active property not found." });
    if (String(property.owner) === String(req.user._id)) return res.status(400).json({ message: "You cannot enquire about your own listing." });
    if (!req.body.message) return res.status(400).json({ message: "Please enter a message." });
    const inquiry = await Inquiry.create({ property: property._id, sender: req.user._id, recipient: property.owner, message: req.body.message, phone: req.body.phone || "" });
    res.status(201).json({ inquiry });
  } catch (error) { next(error); }
};
exports.mine = async (req, res, next) => {
  try {
    const inquiries = await Inquiry.find({ $or: [{ sender: req.user._id }, { recipient: req.user._id }] })
      .populate("property", "title city price images listingType").populate("sender", "name email").populate("recipient", "name email").sort({ createdAt: -1 });
    res.json({ inquiries });
  } catch (error) { next(error); }
};
exports.updateStatus = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) return res.status(404).json({ message: "Enquiry not found." });
    if (String(inquiry.recipient) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ message: "Not allowed." });
    if (!["new", "contacted", "closed"].includes(req.body.status)) return res.status(400).json({ message: "Invalid status." });
    inquiry.status = req.body.status; await inquiry.save();
    res.json({ inquiry });
  } catch (error) { next(error); }
};
