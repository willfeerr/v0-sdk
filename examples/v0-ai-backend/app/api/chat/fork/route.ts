/**
 * Fork chat
 * POST /api/chat/fork - Create a copy of an existing chat
 */

import { v0Handlers } from '@/lib/v0-config'

export const POST = v0Handlers.handleForkChat
