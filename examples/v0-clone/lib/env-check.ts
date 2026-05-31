export interface MissingEnvVar {
  name: string
  description: string
  example: string
  required: boolean
}

export function checkRequiredEnvVars(): MissingEnvVar[] {
  // If V0_API_URL is set, we're using a self-hosted backend (no V0_API_KEY needed)
  const usingSelfHostedBackend = !!process.env.V0_API_URL

  const requiredVars: MissingEnvVar[] = [
    {
      name: 'V0_API_KEY',
      description:
        'Your v0 API key for generating apps (not needed if using V0_API_URL)',
      example: 'v0_sk_...',
      required: !usingSelfHostedBackend, // Only required if NOT using self-hosted
    },
    {
      name: 'AUTH_SECRET',
      description: 'Secret key for NextAuth.js authentication',
      example: 'your-secret-key-here',
      required: true,
    },
    {
      name: 'POSTGRES_URL',
      description: 'PostgreSQL database connection string',
      example: '', // No example - user needs to provide their own
      required: true,
    },
  ]

  const missing = requiredVars.filter((envVar) => {
    if (!envVar.required) return false
    const value = process.env[envVar.name]
    return !value || value.trim() === ''
  })

  return missing
}

export function hasAllRequiredEnvVars(): boolean {
  return checkRequiredEnvVars().length === 0
}

// V0_API_KEY is optional when using V0_API_URL (self-hosted backend)
const hasV0Auth = !!(process.env.V0_API_KEY || process.env.V0_API_URL)

export const hasEnvVars = !!(
  hasV0Auth &&
  process.env.AUTH_SECRET &&
  process.env.POSTGRES_URL
)
