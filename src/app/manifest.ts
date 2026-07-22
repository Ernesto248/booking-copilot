import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Booking Copilot",
    short_name: "Copilot",
    description: "Booking infrastructure for independent tattoo artists.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f2f0e8",
    theme_color: "#0c0d0d",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
