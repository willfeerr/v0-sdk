/**
 * Next.js integration for v0-ai-api
 *
 * Provides ready-to-use API route handlers that are compatible with v0-sdk
 */

import { NextRequest, NextResponse } from 'next/server'
import { createV0AIApi, V0AIApiConfig, ChatDetail } from './index'

export type { V0AIApiConfig } from './index'

/**
 * Create Next.js API route handlers compatible with v0-sdk
 */
export function createV0AIHandlers(config: V0AIApiConfig) {
  const api = createV0AIApi(config)

  /**
   * POST /api/chat - Create a new chat or send message
   * Compatible with v0-sdk chats.create() and chats.sendMessage()
   */
  async function handleChat(
    request: NextRequest,
  ): Promise<NextResponse | Response> {
    try {
      const body = await request.json()
      const {
        message,
        chatId,
        system,
        attachments,
        projectId,
        modelConfiguration,
        responseMode = 'sync',
      } = body

      if (!message) {
        return NextResponse.json(
          { error: 'Message is required' },
          { status: 400 },
        )
      }

      // Determine if streaming
      const isStreaming = responseMode === 'experimental_stream'

      if (chatId) {
        // Send message to existing chat
        if (isStreaming) {
          const { stream } = await api.sendMessageStream({
            chatId,
            message,
            system,
            attachments,
            modelConfiguration,
            responseMode,
          })

          return new Response(stream, {
            headers: {
              'Content-Type': 'text/event-stream',
              'Cache-Control': 'no-cache',
              Connection: 'keep-alive',
            },
          })
        } else {
          const chat = await api.sendMessage({
            chatId,
            message,
            system,
            attachments,
            modelConfiguration,
            responseMode,
          })

          return NextResponse.json(formatChatResponse(chat))
        }
      } else {
        // Create new chat
        if (isStreaming) {
          const { chat, stream } = await api.createChatStream({
            message,
            system,
            attachments,
            projectId,
            modelConfiguration,
            responseMode,
          })

          // Send initial chat info, then stream
          return new Response(stream, {
            headers: {
              'Content-Type': 'text/event-stream',
              'Cache-Control': 'no-cache',
              Connection: 'keep-alive',
              'X-Chat-Id': chat.id,
            },
          })
        } else {
          const chat = await api.createChat({
            message,
            system,
            attachments,
            projectId,
            modelConfiguration,
            responseMode,
          })

          return NextResponse.json(formatChatResponse(chat))
        }
      }
    } catch (error) {
      console.error('Chat API Error:', error)
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? error.message
              : 'Failed to process request',
        },
        { status: 500 },
      )
    }
  }

  /**
   * GET /api/chats/[chatId] - Get a chat by ID
   */
  async function handleGetChat(
    request: NextRequest,
    { params }: { params: Promise<{ chatId: string }> },
  ): Promise<NextResponse> {
    try {
      const { chatId } = await params
      const chat = await api.getChat(chatId)

      if (!chat) {
        return NextResponse.json({ error: 'Chat not found' }, { status: 404 })
      }

      return NextResponse.json(formatChatResponse(chat))
    } catch (error) {
      console.error('Get Chat Error:', error)
      return NextResponse.json({ error: 'Failed to get chat' }, { status: 500 })
    }
  }

  /**
   * DELETE /api/chats/[chatId] - Delete a chat
   */
  async function handleDeleteChat(
    request: NextRequest,
    { params }: { params: Promise<{ chatId: string }> },
  ): Promise<NextResponse> {
    try {
      const { chatId } = await params
      await api.deleteChat(chatId)

      return NextResponse.json({
        id: chatId,
        object: 'chat',
        deleted: true,
      })
    } catch (error) {
      console.error('Delete Chat Error:', error)
      return NextResponse.json(
        { error: 'Failed to delete chat' },
        { status: 500 },
      )
    }
  }

  /**
   * GET /api/chats - List all chats
   */
  async function handleListChats(request: NextRequest): Promise<NextResponse> {
    try {
      const { searchParams } = new URL(request.url)
      const limit = parseInt(searchParams.get('limit') || '20', 10)
      const cursor = searchParams.get('cursor') || undefined

      const chats = await api.listChats({ limit, cursor })

      return NextResponse.json({
        object: 'list',
        data: chats,
      })
    } catch (error) {
      console.error('List Chats Error:', error)
      return NextResponse.json(
        { error: 'Failed to list chats' },
        { status: 500 },
      )
    }
  }

  /**
   * POST /api/chats/fork - Fork a chat
   */
  async function handleForkChat(request: NextRequest): Promise<NextResponse> {
    try {
      const { chatId } = await request.json()

      if (!chatId) {
        return NextResponse.json(
          { error: 'chatId is required' },
          { status: 400 },
        )
      }

      const chat = await api.forkChat(chatId)
      return NextResponse.json(formatChatResponse(chat))
    } catch (error) {
      console.error('Fork Chat Error:', error)
      return NextResponse.json(
        { error: 'Failed to fork chat' },
        { status: 500 },
      )
    }
  }

  /**
   * GET /api/user - Get user info (mock)
   */
  async function handleGetUser(): Promise<NextResponse> {
    return NextResponse.json({
      id: 'local-user',
      object: 'user',
      name: 'Local User',
      email: 'local@v0-ai-api.local',
      avatar: '',
      createdAt: new Date().toISOString(),
    })
  }

  /**
   * GET /api/projects/[projectId] - Get project (mock)
   */
  async function handleGetProject(
    request: NextRequest,
    { params }: { params: Promise<{ projectId: string }> },
  ): Promise<NextResponse> {
    try {
      const { projectId } = await params
      const project = await api.store.getProject?.(projectId)

      if (!project) {
        return NextResponse.json({
          id: projectId,
          object: 'project',
          name: 'Project',
          privacy: 'private',
          createdAt: new Date().toISOString(),
          chats: [],
        })
      }

      return NextResponse.json(project)
    } catch (error) {
      return NextResponse.json(
        { error: 'Failed to get project' },
        { status: 500 },
      )
    }
  }

  return {
    handleChat,
    handleGetChat,
    handleDeleteChat,
    handleListChats,
    handleForkChat,
    handleGetUser,
    handleGetProject,
    api,
  }
}

/**
 * Format chat response to match v0-sdk expectations
 */
function formatChatResponse(chat: ChatDetail) {
  return {
    id: chat.id,
    object: 'chat',
    name: chat.name,
    privacy: chat.privacy,
    shareable: false,
    createdAt: chat.createdAt,
    updatedAt: chat.updatedAt,
    favorite: false,
    authorId: 'local-user',
    projectId: chat.projectId,
    webUrl: `/chat/${chat.id}`,
    apiUrl: `/api/chats/${chat.id}`,
    url: `/chat/${chat.id}`,
    demo: chat.demo,
    text: chat.text,
    messages: chat.messages.map((msg) => ({
      id: msg.id,
      object: 'message',
      content: msg.content,
      createdAt: msg.createdAt,
      updatedAt: msg.updatedAt,
      type: msg.type || 'message',
      role: msg.role,
      finishReason: msg.finishReason,
      apiUrl: `/api/chats/${chat.id}/messages/${msg.id}`,
      authorId: msg.role === 'user' ? 'local-user' : null,
      attachments: msg.attachments,
    })),
    latestVersion: chat.latestVersion
      ? {
          id: chat.latestVersion.id,
          object: 'version',
          status: chat.latestVersion.status,
          createdAt: chat.latestVersion.createdAt,
          updatedAt: chat.latestVersion.updatedAt,
          files: chat.latestVersion.files.map((f) => ({
            object: 'file',
            name: f.name,
            content: f.content,
            locked: f.locked || false,
          })),
        }
      : undefined,
    permissions: {
      write: true,
    },
    metadata: {},
    modelConfiguration: {
      modelId: 'v0-auto',
    },
  }
}

/**
 * Quick setup function for creating all routes
 */
export function setupV0AIRoutes(config: V0AIApiConfig) {
  const handlers = createV0AIHandlers(config)

  return {
    // Main chat endpoint
    chat: {
      POST: handlers.handleChat,
    },
    // Individual chat operations
    'chats/[chatId]': {
      GET: handlers.handleGetChat,
      DELETE: handlers.handleDeleteChat,
    },
    // List chats
    chats: {
      GET: handlers.handleListChats,
    },
    // Fork
    'chats/fork': {
      POST: handlers.handleForkChat,
    },
    // User
    user: {
      GET: handlers.handleGetUser,
    },
    // Projects
    'projects/[projectId]': {
      GET: handlers.handleGetProject,
    },
    handlers,
  }
}
