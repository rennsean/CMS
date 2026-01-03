/** @type {import('next').NextConfig} */
const nextConfig = {
  // Using Node runtime for file system access + uploads
  experimental: {
    serverActions: { bodySizeLimit: '10mb' }
  }
};
module.exports = nextConfig;
