/**
 * Core V0 AI API - Compatible with v0-sdk
 * Uses AI SDK to support any LLM provider (Gemini, OpenAI, Anthropic, etc.)
 */

import { generateText, streamText, Output, tool } from 'ai'
import { z } from 'zod'
import { nanoid } from 'nanoid'
import type {
  V0AIApiConfig,
  ChatDetail,
  ChatMessage,
  CreateChatRequest,
  SendMessageRequest,
  ModelConfig,
  VersionDetail,
  FileDetail,
} from '../types'
import { V0_SYSTEM_PROMPT, parseCodeBlocks } from './prompts'
import { getDefaultStore } from './store'

/**
 * Create a V0-compatible AI API instance
 */
export function createV0AIApi(config: V0AIApiConfig) {
  const store = config.store || getDefaultStore()
  const systemPrompt = config.systemPrompt || V0_SYSTEM_PROMPT

  function getModelConfig(
    request: CreateChatRequest | SendMessageRequest,
  ): ModelConfig {
    if (typeof config.model === 'function') {
      return config.model(request)
    }
    return config.model
  }

  /**
   * Create a new chat with an initial message
   */
  async function createChat(request: CreateChatRequest): Promise<ChatDetail> {
    const modelConfig = getModelConfig(request)
    const chatId = nanoid()
    const messageId = nanoid()
    const now = new Date().toISOString()

    // Create user message
    const userMessage: ChatMessage = {
      id: messageId,
      role: 'user',
      content: request.message,
      createdAt: now,
      type: 'message',
      attachments: request.attachments?.map((a) => ({
        url: a.url,
        size: 0,
      })),
    }

    // Build messages for AI
    const messages: {
      role: 'user' | 'assistant' | 'system'
      content: string
    }[] = []

    if (request.system || systemPrompt) {
      messages.push({
        role: 'system',
        content: request.system || systemPrompt,
      })
    }

    messages.push({
      role: 'user',
      content: request.message,
    })

    // Generate response
    const result = await generateText({
      model: modelConfig.model,
      messages,
      maxTokens: modelConfig.maxTokens || 4096,
      temperature: modelConfig.temperature ?? 0.7,
    })

    // Parse code blocks from response
    const files = parseCodeBlocks(result.text)

    // Create assistant message
    const assistantMessage: ChatMessage = {
      id: nanoid(),
      role: 'assistant',
      content: result.text,
      createdAt: new Date().toISOString(),
      type: 'message',
      finishReason: result.finishReason as ChatMessage['finishReason'],
    }

    // Create version with extracted files
    const version: VersionDetail = {
      id: nanoid(),
      status: 'completed',
      files:
        files.length > 0
          ? files.map((f) => ({
              name: f.name,
              content: f.content,
              locked: false,
            }))
          : [],
      createdAt: now,
      updatedAt: new Date().toISOString(),
    }

    // Create chat
    const chat: ChatDetail = {
      id: chatId,
      object: 'chat',
      name: request.message.slice(0, 50),
      privacy: 'private',
      createdAt: now,
      updatedAt: new Date().toISOString(),
      messages: [userMessage, assistantMessage],
      latestVersion: version,
      projectId: request.projectId,
      text: result.text,
      demo:
        version.files.length > 0
          ? `data:text/html,${encodeURIComponent(generatePreviewHtml(version.files))}`
          : undefined,
    }

    // Save chat
    await store.saveChat(chat)

    return chat
  }

  /**
   * Create a chat with streaming response
   */
  async function createChatStream(request: CreateChatRequest): Promise<{
    chat: ChatDetail
    stream: ReadableStream<Uint8Array>
  }> {
    const modelConfig = getModelConfig(request)
    const chatId = nanoid()
    const messageId = nanoid()
    const now = new Date().toISOString()

    // Create user message
    const userMessage: ChatMessage = {
      id: messageId,
      role: 'user',
      content: request.message,
      createdAt: now,
      type: 'message',
    }

    // Build messages for AI
    const messages: {
      role: 'user' | 'assistant' | 'system'
      content: string
    }[] = []

    if (request.system || systemPrompt) {
      messages.push({
        role: 'system',
        content: request.system || systemPrompt,
      })
    }

    messages.push({
      role: 'user',
      content: request.message,
    })

    // Create initial chat
    const chat: ChatDetail = {
      id: chatId,
      object: 'chat',
      name: request.message.slice(0, 50),
      privacy: 'private',
      createdAt: now,
      messages: [userMessage],
      text: '',
    }

    // Generate streaming response
    const result = streamText({
      model: modelConfig.model,
      messages,
      maxTokens: modelConfig.maxTokens || 4096,
      temperature: modelConfig.temperature ?? 0.7,
    })

    // Create a transform stream to capture the full response
    let fullText = ''
    const encoder = new TextEncoder()
    const decoder = new TextDecoder()

    const transformStream = new TransformStream<Uint8Array, Uint8Array>({
      async transform(chunk, controller) {
        const text = decoder.decode(chunk)
        fullText += text

        // Forward the chunk with SSE formatting
        const sseData = `data: ${JSON.stringify({ type: 'text-delta', text })}\n\n`
        controller.enqueue(encoder.encode(sseData))
      },
      async flush(controller) {
        // Parse files from the complete response
        const files = parseCodeBlocks(fullText)

        // Create assistant message
        const assistantMessage: ChatMessage = {
          id: nanoid(),
          role: 'assistant',
          content: fullText,
          createdAt: new Date().toISOString(),
          type: 'message',
          finishReason: 'stop',
        }

        // Create version
        const version: VersionDetail = {
          id: nanoid(),
          status: 'completed',
          files: files.map((f) => ({
            name: f.name,
            content: f.content,
            locked: false,
          })),
          createdAt: now,
          updatedAt: new Date().toISOString(),
        }

        // Update chat
        chat.messages.push(assistantMessage)
        chat.latestVersion = version
        chat.text = fullText
        chat.updatedAt = new Date().toISOString()

        // Save chat
        await store.saveChat(chat)

        // Send final event
        const finalData = `data: ${JSON.stringify({
          type: 'done',
          chatId: chat.id,
          files: files.map((f) => f.name),
        })}\n\n`
        controller.enqueue(encoder.encode(finalData))
      },
    })

    const stream = result.textStream
      .pipeThrough(new TextEncoderStream())
      .pipeThrough(transformStream)

    return { chat, stream }
  }

  /**
   * Send a message to an existing chat
   */
  async function sendMessage(request: SendMessageRequest): Promise<ChatDetail> {
    const chat = await store.getChat(request.chatId)
    if (!chat) {
      throw new Error(`Chat not found: ${request.chatId}`)
    }

    const modelConfig = getModelConfig(request)
    const now = new Date().toISOString()

    // Create user message
    const userMessage: ChatMessage = {
      id: nanoid(),
      role: 'user',
      content: request.message,
      createdAt: now,
      type: 'message',
    }

    // Build messages for AI (include chat history)
    const messages: {
      role: 'user' | 'assistant' | 'system'
      content: string
    }[] = []

    if (request.system || systemPrompt) {
      messages.push({
        role: 'system',
        content: request.system || systemPrompt,
      })
    }

    // Add previous messages
    for (const msg of chat.messages) {
      if (msg.role === 'user' || msg.role === 'assistant') {
        messages.push({
          role: msg.role,
          content: msg.content,
        })
      }
    }

    // Add new message
    messages.push({
      role: 'user',
      content: request.message,
    })

    // Generate response
    const result = await generateText({
      model: modelConfig.model,
      messages,
      maxTokens: modelConfig.maxTokens || 4096,
      temperature: modelConfig.temperature ?? 0.7,
    })

    // Parse code blocks
    const files = parseCodeBlocks(result.text)

    // Create assistant message
    const assistantMessage: ChatMessage = {
      id: nanoid(),
      role: 'assistant',
      content: result.text,
      createdAt: new Date().toISOString(),
      type: 'message',
      finishReason: result.finishReason as ChatMessage['finishReason'],
    }

    // Update version
    const version: VersionDetail = {
      id: nanoid(),
      status: 'completed',
      files:
        files.length > 0
          ? files.map((f) => ({
              name: f.name,
              content: f.content,
              locked: false,
            }))
          : chat.latestVersion?.files || [],
      createdAt: now,
      updatedAt: new Date().toISOString(),
    }

    // Update chat
    chat.messages.push(userMessage, assistantMessage)
    chat.latestVersion = version
    chat.text = result.text
    chat.updatedAt = new Date().toISOString()

    // Save chat
    await store.saveChat(chat)

    return chat
  }

  /**
   * Send a message with streaming response
   */
  async function sendMessageStream(request: SendMessageRequest): Promise<{
    chat: ChatDetail
    stream: ReadableStream<Uint8Array>
  }> {
    const chat = await store.getChat(request.chatId)
    if (!chat) {
      throw new Error(`Chat not found: ${request.chatId}`)
    }

    const modelConfig = getModelConfig(request)
    const now = new Date().toISOString()

    // Create user message
    const userMessage: ChatMessage = {
      id: nanoid(),
      role: 'user',
      content: request.message,
      createdAt: now,
      type: 'message',
    }

    chat.messages.push(userMessage)

    // Build messages for AI
    const messages: {
      role: 'user' | 'assistant' | 'system'
      content: string
    }[] = []

    if (request.system || systemPrompt) {
      messages.push({
        role: 'system',
        content: request.system || systemPrompt,
      })
    }

    for (const msg of chat.messages) {
      if (msg.role === 'user' || msg.role === 'assistant') {
        messages.push({
          role: msg.role,
          content: msg.content,
        })
      }
    }

    // Generate streaming response
    const result = streamText({
      model: modelConfig.model,
      messages,
      maxTokens: modelConfig.maxTokens || 4096,
      temperature: modelConfig.temperature ?? 0.7,
    })

    // Transform stream
    let fullText = ''
    const encoder = new TextEncoder()
    const decoder = new TextDecoder()

    const transformStream = new TransformStream<Uint8Array, Uint8Array>({
      async transform(chunk, controller) {
        const text = decoder.decode(chunk)
        fullText += text

        const sseData = `data: ${JSON.stringify({ type: 'text-delta', text })}\n\n`
        controller.enqueue(encoder.encode(sseData))
      },
      async flush(controller) {
        const files = parseCodeBlocks(fullText)

        const assistantMessage: ChatMessage = {
          id: nanoid(),
          role: 'assistant',
          content: fullText,
          createdAt: new Date().toISOString(),
          type: 'message',
          finishReason: 'stop',
        }

        const version: VersionDetail = {
          id: nanoid(),
          status: 'completed',
          files:
            files.length > 0
              ? files.map((f) => ({
                  name: f.name,
                  content: f.content,
                  locked: false,
                }))
              : chat.latestVersion?.files || [],
          createdAt: now,
          updatedAt: new Date().toISOString(),
        }

        chat.messages.push(assistantMessage)
        chat.latestVersion = version
        chat.text = fullText
        chat.updatedAt = new Date().toISOString()

        await store.saveChat(chat)

        const finalData = `data: ${JSON.stringify({
          type: 'done',
          chatId: chat.id,
          files: files.map((f) => f.name),
        })}\n\n`
        controller.enqueue(encoder.encode(finalData))
      },
    })

    const stream = result.textStream
      .pipeThrough(new TextEncoderStream())
      .pipeThrough(transformStream)

    return { chat, stream }
  }

  /**
   * Get a chat by ID
   */
  async function getChat(chatId: string): Promise<ChatDetail | null> {
    return store.getChat(chatId)
  }

  /**
   * Delete a chat
   */
  async function deleteChat(chatId: string): Promise<void> {
    await store.deleteChat(chatId)
  }

  /**
   * List all chats
   */
  async function listChats(options?: { limit?: number; cursor?: string }) {
    return store.listChats(options)
  }

  /**
   * Fork a chat (create a copy)
   */
  async function forkChat(chatId: string): Promise<ChatDetail> {
    const original = await store.getChat(chatId)
    if (!original) {
      throw new Error(`Chat not found: ${chatId}`)
    }

    const now = new Date().toISOString()
    const forked: ChatDetail = {
      ...original,
      id: nanoid(),
      name: `${original.name || 'Chat'} (Fork)`,
      createdAt: now,
      updatedAt: now,
      messages: original.messages.map((m) => ({
        ...m,
        id: nanoid(),
      })),
      latestVersion: original.latestVersion
        ? {
            ...original.latestVersion,
            id: nanoid(),
          }
        : undefined,
    }

    await store.saveChat(forked)
    return forked
  }

  return {
    createChat,
    createChatStream,
    sendMessage,
    sendMessageStream,
    getChat,
    deleteChat,
    listChats,
    forkChat,
    store,
  }
}

/**
 * Generate a simple preview HTML for the files
 */
function generatePreviewHtml(files: FileDetail[]): string {
  const mainFile =
    files.find(
      (f) =>
        f.name.includes('page.tsx') ||
        f.name.includes('page.jsx') ||
        f.name.includes('index.tsx') ||
        f.name.includes('index.jsx') ||
        f.name.includes('App.tsx') ||
        f.name.includes('App.jsx'),
    ) || files[0]

  if (!mainFile) {
    return '<html><body><p>No preview available</p></body></html>'
  }

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
  <div id="root"></div>
  <script type="module">
    import React from 'https://esm.sh/react@18'
    import ReactDOM from 'https://esm.sh/react-dom@18/client'
    
    // Note: This is a simplified preview. Full preview requires proper bundling.
    const PreviewMessage = () => React.createElement('div', {
      className: 'p-8 text-center'
    }, [
      React.createElement('h1', { className: 'text-2xl font-bold mb-4' }, 'Code Generated'),
      React.createElement('p', { className: 'text-gray-600' }, 'View the files to see the generated code.'),
    ])
    
    ReactDOM.createRoot(document.getElementById('root')).render(
      React.createElement(PreviewMessage)
    )
  </script>
</body>
</html>`
}

export type V0AIApi = ReturnType<typeof createV0AIApi>
