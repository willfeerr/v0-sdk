# @v0-sdk/ai-api

Self-hosted v0-compatible API using AI SDK. Replace the v0 API with your own AI backend using any model (Gemini, OpenAI, Anthropic, etc.) - completely free!

## Features

- **Drop-in v0 Replacement**: Compatible with v0-sdk and all v0 client examples
- **Any AI Model**: Use Gemini (free tier), OpenAI, Anthropic, or any AI SDK provider
- **Code Generation**: Automatically extracts code blocks from AI responses
- **Streaming Support**: Real-time streaming responses
- **Persistence Ready**: Pluggable storage interface for any database
- **Next.js Integration**: Ready-to-use API route handlers

## Quick Start

### Option 1: Use the v0-ai-backend Example

The fastest way to get started:

```bash
cd examples/v0-ai-backend
cp .env.example .env.local
# Add your GOOGLE_GENERATIVE_AI_API_KEY
pnpm install
pnpm dev
```

Then configure your v0 client:

```env
V0_API_URL=http://localhost:3001/api
```

### Option 2: Add to Your Own Next.js Project

Install the package:

```bash
pnpm add @v0-sdk/ai-api ai
```

Create API routes:

```typescript
// app/api/chat/route.ts
import { createV0AIHandlers } from '@v0-sdk/ai-api/next'

const handlers = createV0AIHandlers({
  model: {
    model: 'google/gemini-2.0-flash',
    maxTokens: 8192,
  },
})

export const POST = handlers.handleChat
```

```typescript
// app/api/chats/[chatId]/route.ts
import { createV0AIHandlers } from '@v0-sdk/ai-api/next'

const handlers = createV0AIHandlers({
  model: { model: 'google/gemini-2.0-flash' },
})

export const GET = handlers.handleGetChat
export const DELETE = handlers.handleDeleteChat
```

## Configuration

### Model Configuration

```typescript
import { createV0AIApi, V0AIApiConfig } from '@v0-sdk/ai-api'

const config: V0AIApiConfig = {
  // Static model
  model: {
    model: 'google/gemini-2.0-flash',
    maxTokens: 8192,
    temperature: 0.7,
  },

  // Or dynamic model selection
  model: (request) => {
    if (request.message.includes('complex')) {
      return { model: 'google/gemini-1.5-pro' }
    }
    return { model: 'google/gemini-2.0-flash' }
  },

  // Custom system prompt
  systemPrompt: 'You are a React expert...',
}
```

### Supported Models

The package uses AI SDK's Vercel AI Gateway format:

| Provider  | Models                                                   |
| --------- | -------------------------------------------------------- |
| Google    | `google/gemini-2.0-flash`, `google/gemini-1.5-pro`       |
| OpenAI    | `openai/gpt-4o`, `openai/gpt-4o-mini`                    |
| Anthropic | `anthropic/claude-3-5-sonnet`, `anthropic/claude-3-opus` |

### Custom Storage

By default, chats are stored in memory. For production, implement the `ChatStore` interface:

```typescript
import { ChatStore, ChatDetail, ChatSummary } from '@v0-sdk/ai-api'

class MyDatabaseStore implements ChatStore {
  async getChat(chatId: string): Promise<ChatDetail | null> {
    // Fetch from your database
  }

  async saveChat(chat: ChatDetail): Promise<void> {
    // Save to your database
  }

  async deleteChat(chatId: string): Promise<void> {
    // Delete from your database
  }

  async listChats(options?: {
    limit?: number
    cursor?: string
  }): Promise<ChatSummary[]> {
    // List from your database
  }
}

const api = createV0AIApi({
  model: { model: 'google/gemini-2.0-flash' },
  store: new MyDatabaseStore(),
})
```

## API Reference

### Core API

```typescript
import { createV0AIApi } from '@v0-sdk/ai-api'

const api = createV0AIApi(config)

// Create a new chat
const chat = await api.createChat({
  message: 'Build a todo app',
  system: 'You are a React expert',
})

// Send a message to existing chat
const updated = await api.sendMessage({
  chatId: chat.id,
  message: 'Add a dark mode toggle',
})

// Get chat by ID
const chat = await api.getChat(chatId)

// List all chats
const chats = await api.listChats({ limit: 20 })

// Delete chat
await api.deleteChat(chatId)

// Fork chat
const forked = await api.forkChat(chatId)
```

### Next.js Handlers

```typescript
import { createV0AIHandlers } from '@v0-sdk/ai-api/next'

const handlers = createV0AIHandlers(config)

// Available handlers:
handlers.handleChat // POST /api/chat
handlers.handleGetChat // GET /api/chats/[chatId]
handlers.handleDeleteChat // DELETE /api/chats/[chatId]
handlers.handleListChats // GET /api/chats
handlers.handleForkChat // POST /api/chat/fork
handlers.handleGetUser // GET /api/user
handlers.handleGetProject // GET /api/projects/[projectId]
```

### Streaming

```typescript
// Create with streaming
const { chat, stream } = await api.createChatStream({
  message: 'Build a dashboard',
})

// Use with Response
return new Response(stream, {
  headers: { 'Content-Type': 'text/event-stream' },
})
```

## Environment Variables

| Variable                       | Description                                       |
| ------------------------------ | ------------------------------------------------- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | For Gemini models                                 |
| `OPENAI_API_KEY`               | For OpenAI models                                 |
| `ANTHROPIC_API_KEY`            | For Anthropic models                              |
| `AI_MODEL`                     | Model to use (default: `google/gemini-2.0-flash`) |
| `V0_SYSTEM_PROMPT`             | Custom system prompt                              |

## Compatibility

This package is designed to be a drop-in replacement for the v0 API when used with v0-sdk clients:

- **simple-v0**: Full compatibility
- **classic-v0**: Full compatibility
- **v0-clone**: Full compatibility

Just set `V0_API_URL` to point to your self-hosted backend.

## License

Apache-2.0
