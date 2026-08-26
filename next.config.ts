import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the Base44 preview origin (host changes when env is recreated).
  allowedDevOrigins: process.env.BASE44_PUBLIC_HOST_SUFFIX
    ? [`3000-${process.env.BASE44_PUBLIC_HOST_SUFFIX}`]
    : [],
};

export default nextConfig;