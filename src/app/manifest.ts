import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Winter Arc — 120-Day Discipline Protocol",
    short_name: "Winter Arc",
    description: "120-Day Personal Transformation and Discipline Tracker",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#08090D",
    theme_color: "#08090D",
    orientation: "portrait",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/apple-touch-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}

