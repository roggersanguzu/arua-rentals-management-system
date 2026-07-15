import { Schema, model, models } from "mongoose";

const userSchema = new Schema({
  name: { type: String, required: true, trim: true }, email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  phone: String, passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["super_admin", "admin", "property_manager", "tenant"], default: "tenant", index: true },
  status: { type: String, enum: ["invited", "active", "suspended"], default: "active", index: true },
  avatar: { url: String, publicId: String }, lastLoginAt: Date, passwordChangedAt: Date,
}, { timestamps: true });
userSchema.set("toJSON",{transform:(_document,returned)=>{Reflect.deleteProperty(returned,"passwordHash");return returned}});
userSchema.set("toObject",{transform:(_document,returned)=>{Reflect.deleteProperty(returned,"passwordHash");return returned}});

export const User = models.User || model("User", userSchema);
