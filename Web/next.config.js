/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@interview-ai/config', '@interview-ai/types', '@interview-ai/validation'],
  reactStrictMode: true,
  async rewrites() {
    const gateway = process.env.GATEWAY_URL || 'http://localhost:4000';
    return [{ source: '/api/v1/:path*', destination: `${gateway}/api/v1/:path*` }];
  },
};

module.exports = nextConfig;
