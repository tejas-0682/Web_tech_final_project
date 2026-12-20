const Property = require("../models/Property");
const Favorite = require("../models/Favorite");

exports.list = async (req, res, next) => {
  try {
    const { city, type, listingType, minPrice, maxPrice, q, status, page = 1, limit = 12 } = req.query;
    const filter = {};
    if (city) filter.city = new RegExp(String(city).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    if (type) filter.type = type;
    if (listingType) filter.listingType = listingType;
    if (status) filter.status = status;
    else filter.status = "active";
    if (minPrice || maxPrice) filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
    if (q) filter.$text = { $search: q };
    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));
    const [items, total] = await Promise.all([
      Property.find(filter).populate("owner", "name role").sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
      Property.countDocuments(filter)
    ]);
    res.json({ properties: items, total, page: pageNum, pages: Math.ceil(total / limitNum) });
  } catch (error) { next(error); }
};
exports.getOne = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate("owner", "name email phone role");
    if (!property || (property.status !== "active" && String(property.owner._id) !== String(req.user?._id) && req.user?.role !== "admin")) return res.status(404).json({ message: "Property not found." });
    res.json({ property });
  } catch (error) { next(error); }
};
exports.create = async (req, res, next) => {
  try {
    const data = { ...req.body, owner: req.user._id };
    if (typeof data.amenities === "string") data.amenities = data.amenities.split(",").map(x => x.trim()).filter(Boolean);
    const property = await Property.create(data);
    res.status(201).json({ property });
  } catch (error) { next(error); }
};
exports.update = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found." });
    if (String(property.owner) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ message: "You can only edit your own listings." });
    const allowed = ["title","description","type","listingType","price","address","city","state","bedrooms","bathrooms","area","amenities"];
    allowed.forEach(key => { if (req.body[key] !== undefined) property[key] = key === "amenities" && typeof req.body[key] === "string" ? req.body[key].split(",").map(x => x.trim()).filter(Boolean) : req.body[key]; });
    await property.save();
    res.json({ property });
  } catch (error) { next(error); }
};
exports.remove = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found." });
    if (String(property.owner) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ message: "You can only delete your own listings." });
    await Promise.all([property.deleteOne(), Favorite.deleteMany({ property: property._id })]);
    res.json({ message: "Property deleted." });
  } catch (error) { next(error); }
};
exports.mine = async (req, res, next) => {
  try { res.json({ properties: await Property.find({ owner: req.user._id }).sort({ createdAt: -1 }) }); }
  catch (error) { next(error); }
};
