import type { MetadataRoute } from "next";
import { absoluteUrl, SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/rentals", "/login"],
        disallow: ["/admin/", "/tenant/", "/api/", "/register", "/forgot-password", "/reset-password", "/booking-status"],
      },
      {
        userAgent: "Googlebot",
        allow: ["/", "/rentals", "/login"],
        disallow: ["/admin/", "/tenant/", "/api/", "/register", "/forgot-password", "/reset-password", "/booking-status"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL,
  };
}
