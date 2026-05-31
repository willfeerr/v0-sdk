/**
 * User endpoint
 * GET /api/user - Get current user info (mock for local development)
 */

import { v0Handlers } from '@/lib/v0-config'

export const GET = v0Handlers.handleGetUser
