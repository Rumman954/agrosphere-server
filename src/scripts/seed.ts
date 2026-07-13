import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { env } from "../src/config/env";
import { User } from "../src/models/User";
import { Product } from "../src/models/Product";

dotenv.config();

const seedProducts = [
  {
    title: "Hybrid Tomato Seeds — BARI-7",
    shortDescription:
      "High-yield tomato seeds suited for homestead and commercial plots.",
    fullDescription:
      "BARI-7 hybrid tomato seeds deliver firm fruit and reliable germination for Bangladesh growing conditions.",
    price: 180,
    category: "Seeds",
    rating: 4.7,
    location: "Dhaka",
    imageUrl:
      "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80",
    stock: 140,
  },
  {
    title: "Organic Compost Fertilizer 20kg",
    shortDescription:
      "Nutrient-rich compost to improve soil structure and plant growth.",
    fullDescription:
      "This 20kg organic compost blend boosts soil organic matter for vegetables and nursery beds.",
    price: 650,
    category: "Fertilizers",
    rating: 4.8,
    location: "Gazipur",
    imageUrl:
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80",
    stock: 85,
  },
  {
    title: "Drip Irrigation Starter Kit",
    shortDescription:
      "Water-saving drip kit for vegetable beds and small orchard rows.",
    fullDescription:
      "Includes mainline tubing, drippers, connectors, and a basic filter for small-plot irrigation.",
    price: 2800,
    category: "Irrigation",
    rating: 4.9,
    location: "Jessore",
    imageUrl:
      "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80",
    stock: 30,
  },
];

async function seed() {
  await mongoose.connect(env.mongodbUri);
  console.log("Connected to MongoDB for seeding");

  await Promise.all([User.deleteMany({}), Product.deleteMany({})]);

  const password = await bcrypt.hash("User@12345", 10);
  const adminPassword = await bcrypt.hash("Admin@12345", 10);

  const [user, admin] = await User.create([
    {
      name: "AgroSphere User",
      email: "user@agrosphere.com",
      password,
      role: "user",
    },
    {
      name: "AgroSphere Admin",
      email: "admin@agrosphere.com",
      password: adminPassword,
      role: "admin",
    },
  ]);

  await Product.insertMany(
    seedProducts.map((item) => ({
      ...item,
      createdBy: admin._id,
      images: [item.imageUrl],
    })),
  );

  console.log("Seed complete");
  console.log("User:", user.email, "/ User@12345");
  console.log("Admin:", admin.email, "/ Admin@12345");

  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
