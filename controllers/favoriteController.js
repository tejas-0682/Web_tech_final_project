const Favorite = require("../models/Favorite");
const Property = require("../models/Property");
exports.list = async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id }).populate({ path: "property", populate: { path: "owner", select: "name" } }).sort({ createdAt: -1 });
    res.json({ favorites });
  } catch (error) { next(error); }
};
exports.add = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.propertyId);
    if (!property || property.status !== "active") return res.status(404).json({ message: "Property not found." });
    await Favorite.findOneAndUpdate({ user: req.user._id, property: property._id }, { user: req.user._id, property: property._id }, { upsert: true, new: true });
    res.status(201).json({ message: "Added to favourites." });
  } catch (error) { next(error); }
};
exports.remove = async (req, res, next) => {
  try { await Favorite.findOneAndDelete({ user: req.user._id, property: req.params.propertyId }); res.json({ message: "Removed from favourites." }); }
  catch (error) { next(error); }
};
