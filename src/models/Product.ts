import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IProduct extends Document {
  title: string;
  shortDescription: string;
  fullDescription: string;
  price: number;
  category: string;
  rating: number;
  location: string;
  imageUrl: string;
  images: string[];
  stock: number;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true },
    shortDescription: { type: String, required: true, trim: true },
    fullDescription: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    location: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true },
    images: { type: [String], default: [] },
    stock: { type: Number, required: true, min: 0, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

export const Product: Model<IProduct> =
  mongoose.models.Product ||
  mongoose.model<IProduct>("Product", productSchema);
