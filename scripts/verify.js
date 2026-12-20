const fs = require("fs");
const path = require("path");
const required = [
  "server.js","package.json",".env.example","README.md","public/index.html","public/app.js","public/styles.css",
  "models/User.js","models/Property.js","models/Inquiry.js","models/Favorite.js","models/ContactMessage.js",
  "routes/authRoutes.js","routes/propertyRoutes.js","routes/inquiryRoutes.js","routes/favoriteRoutes.js","routes/contactRoutes.js","routes/adminRoutes.js",
  "postman/PropertyPro.postman_collection.json","postman/PropertyPro.postman_environment.json"
];
let missing = required.filter(file => !fs.existsSync(path.join(__dirname,"..",file)));
if (missing.length) { console.error("Missing:", missing.join(", ")); process.exit(1); }
const collection = JSON.parse(fs.readFileSync(path.join(__dirname,"../postman/PropertyPro.postman_collection.json")));
const env = JSON.parse(fs.readFileSync(path.join(__dirname,"../postman/PropertyPro.postman_environment.json")));
if (!collection.item?.length || !env.values?.some(v => v.key === "baseUrl")) throw new Error("Postman files are invalid.");
console.log(`Verified ${required.length} required paths and valid Postman JSON.`);
