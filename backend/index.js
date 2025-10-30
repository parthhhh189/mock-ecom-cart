import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { v4 as uuidv4 } from "uuid";

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ====== CONFIG ======
const PORT = process.env.PORT || 4000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mockecom";

// ====== CONNECT MONGODB ======
mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ Mongo connection error:", err));

// ====== SCHEMAS ======
const productSchema = new mongoose.Schema({
  id: String,
  name: String,
  price: Number,
  description: String,
  image: String,
});

const cartItemSchema = new mongoose.Schema({
  id: String,
  productId: String,
  qty: Number,
});

const Product = mongoose.model("Product", productSchema);
const CartItem = mongoose.model("CartItem", cartItemSchema);

// ====== SEED PRODUCTS ======
async function seedProducts() {
  const count = await Product.countDocuments();
  if (count === 0) {
    const products = [
      { id: "p1", name: "Classic Cotton T-Shirt", price: 29.99, description: "Soft premium cotton for everyday comfort", image: "https://via.placeholder.com/200x200?text=T-Shirt" },
      { id: "p2", name: "Denim Jacket", price: 89.99, description: "Timeless style with a modern fit", image: "https://via.placeholder.com/200x200?text=Denim+Jacket" },
      { id: "p3", name: "Slim Fit Jeans", price: 79.99, description: "Comfortable stretch denim in classic black", image: "https://via.placeholder.com/200x200?text=Jeans" },
      { id: "p4", name: "Cozy Knit Sweater", price: 64.99, description: "Warm and stylish for any occasion", image: "https://via.placeholder.com/200x200?text=Knit+Sweater" },
      { id: "p5", name: "Classic Sneakers", price: 99.99, description: "Versatile footwear for everyday wear", image: "https://via.placeholder.com/200x200?text=Sneakers" },
      { id: "p6", name: "Elegant Black Dress", price: 119.99, description: "Sophisticated style for special moments", image: "https://via.placeholder.com/200x200?text=Black+Dress" },
      { id: "p7", name: "Noise-Cancelling Headphones", price: 89.5, description: "Immerse yourself in rich, uninterrupted sound", image: "https://via.placeholder.com/200x200?text=Headphones" },
      { id: "p8", name: "Smartwatch", price: 99.99, description: "Track fitness and notifications on the go", image: "https://via.placeholder.com/200x200?text=Smartwatch" },
      { id: "p9", name: "Wireless Mouse", price: 19.99, description: "Smooth navigation with ergonomic design", image: "https://via.placeholder.com/200x200?text=Mouse" },
      { id: "p10", name: "Laptop Sleeve", price: 25.0, description: "Sleek protection for your laptop", image: "https://via.placeholder.com/200x200?text=Laptop+Sleeve" },
      { id: "p11", name: "Sunglasses", price: 12.5, description: "Protect your eyes with classic style", image: "https://via.placeholder.com/200x200?text=Sunglasses" },
      { id: "p12", name: "Backpack", price: 39.0, description: "Durable and spacious for travel or school", image: "https://via.placeholder.com/200x200?text=Backpack" },
      { id: "p13", name: "Blue Hoodie", price: 29.99, description: "Casual comfort with a modern look", image: "https://via.placeholder.com/200x200?text=Hoodie" },
      { id: "p14", name: "Sneaker", price: 59.99, description: "Stylish and comfortable streetwear shoes", image: "https://via.placeholder.com/200x200?text=Sneaker" },
    ];

    await Product.insertMany(products);
    console.log("✅ Seeded all products");
  }
}
seedProducts();

// ====== ROUTES ======

// ✅ Get all products
app.get("/api/products", async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

// ✅ Get cart
app.get("/api/cart", async (req, res) => {
  const cartItems = await CartItem.find();
  const products = await Product.find();
  const enriched = cartItems.map((it) => {
    const p = products.find((p) => p.id === it.productId) || {};
    return { ...it._doc, name: p.name || "Unknown", price: p.price || 0 };
  });
  const total = enriched.reduce((sum, it) => sum + it.price * it.qty, 0);
  res.json({ items: enriched, total: Number(total.toFixed(2)) });
});

// ✅ Add to cart
app.post("/api/cart", async (req, res) => {
  const { productId, qty } = req.body;
  if (!productId || !qty)
    return res.status(400).json({ error: "productId and qty required" });

  const existing = await CartItem.findOne({ productId });
  if (existing) {
    existing.qty += Number(qty);
    await existing.save();
    return res.json({ item: existing });
  }

  const newItem = await CartItem.create({ id: uuidv4(), productId, qty });
  res.status(201).json({ item: newItem });
});

// ✅ Update cart item qty
app.put("/api/cart/:id", async (req, res) => {
  const { qty } = req.body;
  if (qty < 0) return res.status(400).json({ error: "Invalid qty" });

  const item = await CartItem.findOne({ id: req.params.id });
  if (!item) return res.status(404).json({ error: "Item not found" });

  if (qty === 0) {
    await CartItem.deleteOne({ id: req.params.id });
    return res.status(204).send();
  }

  item.qty = qty;
  await item.save();
  res.json({ item });
});

// ✅ Delete from cart
app.delete("/api/cart/:id", async (req, res) => {
  await CartItem.deleteOne({ id: req.params.id });
  res.status(204).send();
});

// ✅ Checkout
app.post("/api/checkout", async (req, res) => {
  const { name, email } = req.body;
  if (!name || !email)
    return res.status(400).json({ error: "name and email required" });

  const cartItems = await CartItem.find();
  if (cartItems.length === 0)
    return res.status(400).json({ error: "Cart is empty" });

  const products = await Product.find();
  const enriched = cartItems.map((it) => {
    const p = products.find((p) => p.id === it.productId) || {};
    return { ...it._doc, name: p.name || "Unknown", price: p.price || 0 };
  });
  const total = enriched.reduce((sum, it) => sum + it.price * it.qty, 0);

  const receipt = {
    receiptId: uuidv4(),
    name,
    email,
    items: enriched,
    total: Number(total.toFixed(2)),
    timestamp: new Date().toISOString(),
  };

  await CartItem.deleteMany({});
  res.json({ receipt });
});

// ====== START SERVER ======
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
