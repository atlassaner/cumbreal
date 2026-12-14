/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  // The badge sits over the page in rendered lint screenshots; the agent file is not part of the app.
  devIndicators: false,
  agentRules: false,
};

module.exports = nextConfig;
