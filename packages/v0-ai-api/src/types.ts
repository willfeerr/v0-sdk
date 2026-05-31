/**
 * Types for v0-compatible AI API
 */

// Model configuration types
export interface ModelConfig {
  /**
   * The AI model to use. Can be any model string supported by AI SDK.
   * Examples: 'google/gemini-2.0-flash', 'openai/gpt-4o', 'anthropic/claude-3-5-sonnet'
   */
  model: string

  /**
   * API key for the model provider (if not using Vercel AI Gateway)
   */
  apiKey?: string

  /**
   * Custom base URL for the model provider
   */
  baseURL?: string

  /**
   * Maximum number of tokens to generate
   */
  maxTokens?: number

  /**
   * Temperature for generation (0-2)
   */
  temperature?: number
}

// Chat types compatible with v0-sdk
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  createdAt: string
  updatedAt?: string
  type?: string
  finishReason?:
    | 'stop'
    | 'length'
    | 'content-filter'
    | 'tool-calls'
    | 'error'
    | 'other'
  attachments?: Attachment[]
}

export interface Attachment {
  url: string
  name?: string
  contentType?: string
  size: number
  content?: string
  type?: 'screenshot' | 'figma' | 'zip'
}

export interface FileDetail {
  name: string
  content: string
  locked?: boolean
}

export interface VersionDetail {
  id: string
  status: 'pending' | 'completed' | 'failed'
  files: FileDetail[]
  createdAt: string
  updatedAt?: string
}

export interface ChatDetail {
  id: string
  object: 'chat'
  name?: string
  privacy: 'public' | 'private'
  createdAt: string
  updatedAt?: string
  messages: ChatMessage[]
  latestVersion?: VersionDetail
  projectId?: string
  text: string
  demo?: string
}

export interface ChatSummary {
  id: string
  object: 'chat'
  name?: string
  privacy: 'public' | 'private'
  createdAt: string
  updatedAt?: string
  latestVersion?: {
    id: string
    status: 'pending' | 'completed' | 'failed'
    createdAt: string
  }
}

// Request types
export interface CreateChatRequest {
  message: string
  system?: string
  attachments?: { url: string }[]
  projectId?: string
  modelConfiguration?: {
    modelId?: string
    imageGenerations?: boolean
    thinking?: boolean
  }
  responseMode?: 'sync' | 'async' | 'experimental_stream'
}

export interface SendMessageRequest {
  chatId: string
  message: string
  attachments?: { url: string }[]
  system?: string
  modelConfiguration?: {
    modelId?: string
    imageGenerations?: boolean
    thinking?: boolean
  }
  responseMode?: 'sync' | 'async' | 'experimental_stream'
}

// Store interface for persistence
export interface ChatStore {
  getChat(chatId: string): Promise<ChatDetail | null>
  saveChat(chat: ChatDetail): Promise<void>
  deleteChat(chatId: string): Promise<void>
  listChats(options?: {
    limit?: number
    cursor?: string
  }): Promise<ChatSummary[]>
  getProject?(projectId: string): Promise<ProjectDetail | null>
  saveProject?(project: ProjectDetail): Promise<void>
}

export interface ProjectDetail {
  id: string
  object: 'project'
  name: string
  privacy: 'private' | 'team'
  createdAt: string
  updatedAt?: string
  chats: ChatSummary[]
}

// API configuration
export interface V0AIApiConfig {
  /**
   * Model configuration - can be a single model or a function that returns model config
   */
  model:
    | ModelConfig
    | ((request: CreateChatRequest | SendMessageRequest) => ModelConfig)

  /**
   * Storage adapter for chat persistence
   * If not provided, uses in-memory storage (not suitable for production)
   */
  store?: ChatStore

  /**
   * System prompt to use for all chats
   */
  systemPrompt?: string

  /**
   * Custom code generation prompt
   */
  codeGenerationPrompt?: string

  /**
   * Enable streaming responses
   */
  enableStreaming?: boolean

  /**
   * Rate limiting configuration
   */
  rateLimit?: {
    maxRequests: number
    windowMs: number
  }
}

// Stream event types
export interface StreamEvent {
  type: 'text-delta' | 'code-delta' | 'file-delta' | 'status' | 'error' | 'done'
  data: unknown
}

// Response types
export interface CreateChatResponse {
  chat: ChatDetail
  stream?: ReadableStream<Uint8Array>
}

export interface SendMessageResponse {
  chat: ChatDetail
  stream?: ReadableStream<Uint8Array>
}
