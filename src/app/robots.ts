import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/professionals", "/privacy", "/terms"],
        disallow: ["/dashboard", "/professional", "/admin", "/api"],
      },
    ],
  };
}
