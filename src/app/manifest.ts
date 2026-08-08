import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Arua Rental Property Intelligence",
    short_name: "Arua Rental",
    description:
      "Rental operations, resident services and property intelligence for Arua.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f7fb",
    theme_color: "#173f32",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
