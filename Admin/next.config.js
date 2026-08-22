/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@interview-ai/config', '@interview-ai/types', '@interview-ai/validation'],
  reactStrictMode: true,
};

module.exports = nextConfig;
