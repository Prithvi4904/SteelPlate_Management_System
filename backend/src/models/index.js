import { User } from "./User.js";
import { Order } from "./Order.js";
import { Review } from "./Review.js";
import { SystemSettings } from "./SystemSettings.js";

// User <-> Order
// A User can have many Orders
User.hasMany(Order, { foreignKey: "UserId", as: "orders" });
Order.belongsTo(User, { foreignKey: "UserId", as: "user" });

// Order <-> Review
// An Order can have one Review
Order.hasOne(Review, { foreignKey: "LinkedOrderId", as: "review" });
Review.belongsTo(Order, { foreignKey: "LinkedOrderId", as: "order" });

// User <-> Review
// A User can write many Reviews
User.hasMany(Review, { foreignKey: "UserId", as: "reviews" });
Review.belongsTo(User, { foreignKey: "UserId", as: "reviewer" });

export { User, Order, Review, SystemSettings };
