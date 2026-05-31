/**
 * Shared v0 AI API configuration
 * Configure your AI model and settings here
 */

import { createV0AIHandlers, V0AIApiConfig } from '@v0-sdk/ai-api/next'

// Get the model from environment or use Gemini as default
const model = process.env.AI_MODEL || 'google/gemini-2.0-flash'

// API configuration
const config: V0AIApiConfig = {
  model: {
    // Use Vercel AI Gateway format - works with any supported provider
    // Examples:
    // - google/gemini-2.0-flash (free tier available)
    // - google/gemini-1.5-pro
    // - openai/gpt-4o
    // - openai/gpt-4o-mini
    // - anthropic/claude-3-5-sonnet
    model: model,
    
    // Optional: customize generation settings
    maxTokens: 8192,
    temperature: 0.7,
  },
  
  // Optional: Custom system prompt
  systemPrompt: process.env.V0_SYSTEM_PROMPT || undefined,
  
  // Enable streaming by default
  enableStreaming: true,
}

// Create handlers
export const v0Handlers = createV0AIHandlers(config)

// Export the API instance for direct usage
export const v0Api = v0Handlers.api
