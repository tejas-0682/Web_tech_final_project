const ContactMessage = require("../models/ContactMessage");
exports.create = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) return res.status(400).json({ message: "All fields are required." });
    const saved = await ContactMessage.create({ name, email, subject, message });
    res.status(201).json({ message: "Thanks — your message has been received.", id: saved._id });
  } catch (error) { next(error); }
};
