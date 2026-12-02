import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(process.cwd()),
  async rewrites() {
    if (process.env.NODE_ENV === "development") {
      return [
        {
          source: "/api/predict",
          destination: "http://127.0.0.1:8000/api/predict",
        },
      ];
    }
    return [];
  },
};

export default nextConfig;
