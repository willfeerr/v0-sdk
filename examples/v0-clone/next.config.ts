import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true, // Enable strict mode for better development experience
  transpilePackages: ['@v0-sdk/react', 'v0-sdk'],
}

export default nextConfig
