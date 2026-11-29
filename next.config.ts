import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build sebagai file HTML statis (folder `out/`) agar bisa diupload
  // ke "Static HTML Site" di CloudPanel tanpa butuh Node.js di server.
  output: "export",
  // /rekap -> /rekap/index.html, supaya nginx bisa menemukan halamannya.
  trailingSlash: true,
};

export default nextConfig;
