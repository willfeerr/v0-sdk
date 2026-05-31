/**
 * Individual chat operations
 * GET /api/chats/[chatId] - Get chat by ID
 * DELETE /api/chats/[chatId] - Delete chat
 */

import { v0Handlers } from '@/lib/v0-config'

export const GET = v0Handlers.handleGetChat
export const DELETE = v0Handlers.handleDeleteChat
