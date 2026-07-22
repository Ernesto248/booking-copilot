import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return ["", "/es", "/artist/alex-rivera", "/es/artist/alex-rivera"].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: path.includes("artist") ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.8,
  }));
}
