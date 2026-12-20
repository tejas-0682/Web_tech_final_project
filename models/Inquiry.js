const mongoose = require("mongoose");
const inquirySchema = new mongoose.Schema({
  property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  phone: { type: String, trim: true, default: "" },
  status: { type: String, enum: ["new", "contacted", "closed"], default: "new" }
}, { timestamps: true });
module.exports = mongoose.model("Inquiry", inquirySchema);
