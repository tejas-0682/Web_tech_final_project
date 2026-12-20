const mongoose = require("mongoose");
const propertySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, maxlength: 5000 },
  type: { type: String, enum: ["Apartment", "House", "Villa", "Plot", "Commercial"], required: true },
  listingType: { type: String, enum: ["sale", "rent"], required: true },
  price: { type: Number, required: true, min: 1 },
  address: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true, index: true },
  state: { type: String, required: true, trim: true },
  bedrooms: { type: Number, min: 0, default: 0 },
  bathrooms: { type: Number, min: 0, default: 0 },
  area: { type: Number, min: 1, required: true },
  amenities: [{ type: String, trim: true }],
  images: [{ type: String }],
  status: { type: String, enum: ["pending", "active", "rejected", "sold", "rented"], default: "active" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true }
}, { timestamps: true });
propertySchema.index({ title: "text", description: "text", city: "text", address: "text" });
module.exports = mongoose.model("Property", propertySchema);
