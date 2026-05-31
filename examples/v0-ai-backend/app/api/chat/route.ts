/**
 * Main chat endpoint - compatible with v0-sdk
 * POST /api/chat - Create new chat or send message to existing chat
 */

import { v0Handlers } from '@/lib/v0-config'

export const POST = v0Handlers.handleChat
