import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    { url: absoluteUrl("/"), lastModified, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/rentals"), lastModified, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/login"), lastModified, changeFrequency: "weekly", priority: 0.6 },
  ];
}
