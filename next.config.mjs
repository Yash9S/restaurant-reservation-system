/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push("sqlite3");
    }
    return config;
  },
  serverExternalPackages: ["sqlite3"],
};

export default nextConfig;
