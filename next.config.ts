import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Eski hesaplama adresi yeni İmalat Sistemleri sayfasına yönlenir (Google ve eski bağlantılar için)
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/hesaplama", destination: "/imalat-sistemleri", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "api.onedrive.com",
      },
      {
        protocol: "https",
        hostname: "**.onedrive.live.com",
      },
      {
        protocol: "https",
        hostname: "**.sharepoint.com",
      },
      {
        protocol: "https",
        hostname: "1drv.ms",
      },
    ],
  },
};

export default nextConfig;
