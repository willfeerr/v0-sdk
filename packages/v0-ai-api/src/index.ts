/**
 * v0-ai-api - Self-hosted AI API compatible with v0-sdk
 * 
 * Use this package to create your own v0-compatible backend using any AI model
 * supported by the AI SDK (Gemini, OpenAI, Anthropic, etc.)
 */

// Core API
export { createV0AIApi } from './lib/api'
export type { V0AIApi } from './lib/api'

// Types
export type {
  V0AIApiConfig,
  ModelConfig,
  ChatStore,
  ChatDetail,
  ChatSummary,
  ChatMessage,
  CreateChatRequest,
  SendMessageRequest,
  FileDetail,
  VersionDetail,
  ProjectDetail,
  Attachment,
  StreamEvent,
} from './types'

// Utilities
export { parseCodeBlocks, V0_SYSTEM_PROMPT } from './lib/prompts'
export { InMemoryStore, getDefaultStore } from './lib/store'
