import { Schema } from "mongoose";

export const assetSchema = new Schema({
  url: { type: String, required: true }, publicId: { type: String, required: true },
  resourceType: { type: String, enum: ["image", "video", "raw"], required: true },
  format: String, bytes: Number, width: Number, height: Number, duration: Number,
  originalName: String,
}, { _id: false });

export const addressSchema = new Schema({ line1: String, line2: String, city: String, district: String, country: { type: String, default: "Uganda" } }, { _id: false });
