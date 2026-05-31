# v0 AI API - Implementation Guide

This document explains how the `@v0-sdk/ai-api` package works and how to extend it.

## Architecture

```
v0-ai-api/
├── src/
│   ├── types.ts          # Type definitions
│   ├── lib/
│   │   ├── api.ts        # Core API logic
│   │   ├── prompts.ts    # System prompts & parsing
│   │   └── store.ts      # Chat persistence interface
│   ├── index.ts          # Main exports
│   └── next.ts           # Next.js handlers
└── README.md
```

## Core Concepts

### 1. V0AIApi Class

The main class that handles all v0 API operations:

```typescript
import { V0AIApi } from '@v0-sdk/ai-api'

const api = new V0AIApi({
  model: 'google/gemini-2.0-flash',
  store: myCustomStore,
  prompts: customPrompts,
})
```

**Methods:**

- `createChat(messages)` - Create a new chat
- `sendMessage(chatId, message)` - Send message to chat
- `streamChat(chatId, message)` - Stream response
- `getChat(chatId)` - Get chat history
- `listChats()` - List all chats
- `deleteChat(chatId)` - Delete a chat
- `forkChat(chatId, fromMessageId)` - Fork a chat

### 2. Chat Store

The `ChatStore` interface defines how chats are persisted:

```typescript
interface ChatStore {
  getChat(chatId: string): Promise<Chat | null>
  saveChat(chat: Chat): Promise<void>
  deleteChat(chatId: string): Promise<void>
  listChats(): Promise<Chat[]>
}
```

**Default Implementation:**
The `MemoryChatStore` keeps chats in memory (resets on server restart).

**Custom Implementation Example:**

```typescript
import { ChatStore, Chat } from '@v0-sdk/ai-api'
import { db } from './database'

class DatabaseChatStore implements ChatStore {
  async getChat(chatId: string): Promise<Chat | null> {
    return db.chat.findUnique({ where: { id: chatId } })
  }

  async saveChat(chat: Chat): Promise<void> {
    await db.chat.upsert({
      where: { id: chat.id },
      create: chat,
      update: chat,
    })
  }

  async deleteChat(chatId: string): Promise<void> {
    await db.chat.delete({ where: { id: chatId } })
  }

  async listChats(): Promise<Chat[]> {
    return db.chat.findMany()
  }
}

// Use it:
const api = new V0AIApi({
  model: 'google/gemini-2.0-flash',
  store: new DatabaseChatStore(),
})
```

### 3. System Prompts

The `getV0SystemPrompt()` function returns the system prompt for code generation:

```typescript
import { getV0SystemPrompt } from '@v0-sdk/ai-api'

const prompt = getV0SystemPrompt()
// Returns a prompt optimized for generating React/Next.js components
```

You can customize it:

```typescript
const api = new V0AIApi({
  model: 'google/gemini-2.0-flash',
  systemPrompt: `
    You are an expert UI developer.
    Generate only React components using Tailwind CSS.
    ...your custom instructions...
  `,
})
```

### 4. Code Parsing

The API automatically extracts code blocks from responses:

```typescript
const response = await api.sendMessage(chatId, 'Create a button')
// response.content contains the raw response text
// response.code contains extracted { filename, language, code } blocks
```

## Next.js Integration

The `createV0AIHandlers()` function creates ready-to-use Next.js route handlers:

```typescript
import { createV0AIHandlers, V0AIApiConfig } from '@v0-sdk/ai-api/next'

const config: V0AIApiConfig = {
  model: {
    model: 'google/gemini-2.0-flash',
    maxTokens: 8192,
  },
  enableStreaming: true,
}

export const v0Handlers = createV0AIHandlers(config)

// In route.ts:
export const POST = v0Handlers.handleChat
export const GET = v0Handlers.handleGetChat
```

## Stream Handling

The API supports streaming responses for real-time updates:

```typescript
// Server-side
const stream = await api.streamChat(chatId, 'Create a navbar')

for await (const chunk of stream) {
  console.log(chunk.type) // 'text-delta', 'code-block', 'metadata'
  console.log(chunk.delta) // Partial content
}
```

## AI SDK Integration

The API uses Vercel's AI SDK to support multiple providers:

**Supported Models:**

- `google/gemini-2.0-flash` (free tier available)
- `google/gemini-1.5-pro`
- `openai/gpt-4o`
- `openai/gpt-4-turbo`
- `anthropic/claude-3-5-sonnet`
- `anthropic/claude-opus-4.6`

**Environment Variables:**

```bash
# For Gemini (free)
GOOGLE_GENERATIVE_AI_API_KEY=your_key

# For OpenAI
OPENAI_API_KEY=your_key

# For Claude
ANTHROPIC_API_KEY=your_key
```

The AI SDK automatically uses the Vercel AI Gateway, which handles authentication for supported providers.

## Message Format

Messages follow the AI SDK format:

```typescript
interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string | ContentPart[]
}

interface ContentPart {
  type: 'text' | 'code'
  text?: string
  code?: {
    filename: string
    language: string
    content: string
  }
}
```

## Error Handling

The API throws descriptive errors:

```typescript
try {
  const chat = await api.createChat([
    { role: 'user', content: 'Create a button' },
  ])
} catch (error) {
  if (error.code === 'RATE_LIMIT') {
    console.error('Rate limited')
  } else if (error.code === 'MODEL_ERROR') {
    console.error('Model error:', error.message)
  }
}
```

## Testing

Example test file:

```typescript
import { V0AIApi } from '@v0-sdk/ai-api'
import { MemoryChatStore } from '@v0-sdk/ai-api'

describe('V0AIApi', () => {
  it('creates a chat', async () => {
    const api = new V0AIApi({
      model: 'google/gemini-2.0-flash',
      store: new MemoryChatStore(),
    })

    const chat = await api.createChat([
      { role: 'user', content: 'Create a button' },
    ])

    expect(chat.id).toBeDefined()
    expect(chat.messages.length).toBeGreaterThan(1)
  })
})
```

## Advanced: Custom Prompt Processing

To customize how code is extracted from responses:

````typescript
import { parseCodeBlocks } from '@v0-sdk/ai-api/lib'

const response = 'Some text\n```tsx\nconst App = () => <div/>\n```'
const blocks = parseCodeBlocks(response)

console.log(blocks)
// [{ language: 'tsx', code: 'const App = () => <div/>' }]
````

## Migration from Official v0 API

If you're switching from the official v0 API:

**Before:**

```typescript
import { v0 } from 'v0-sdk'
const chat = await v0.chats.create({ message: 'Create a button' })
```

**After (self-hosted):**

```typescript
import { v0 } from 'v0-sdk'

// Set environment variable:
process.env.V0_API_URL = 'http://localhost:3001/api'

// Usage is identical!
const chat = await v0.chats.create({ message: 'Create a button' })
```

The v0-sdk automatically uses your custom API endpoint when `V0_API_URL` is set.

## Troubleshooting

**Issue: Model not available**

- Solution: Check provider is enabled in AI Gateway
- Use curl to test: `curl https://ai-gateway.vercel.sh/v1/models`

**Issue: Rate limiting**

- Solution: Add exponential backoff retry logic
- Consider using Upstash Redis for caching

**Issue: Out of memory**

- Solution: Use database store instead of memory store
- Clear old chats periodically

## Contributing

To extend the API:

1. Add new methods to `V0AIApi` class in `src/lib/api.ts`
2. Update types in `src/types.ts`
3. Add Next.js handlers in `src/next.ts`
4. Document in README.md
5. Add tests

See the main repository CONTRIBUTING.md for guidelines.
