# V0 AI Backend

Self-hosted v0-compatible API backend using AI SDK. Use any AI model (Gemini, OpenAI, Anthropic, etc.) as your v0 backend - completely free!

## Quick Start

1. **Install dependencies:**

   ```bash
   pnpm install
   ```

2. **Set up environment variables:**

   ```bash
   cp .env.example .env.local
   ```

   Add your API key:

   ```env
   # For Gemini (recommended - has free tier)
   GOOGLE_GENERATIVE_AI_API_KEY=your-key

   # Or for OpenAI
   OPENAI_API_KEY=your-key

   # Or for Anthropic
   ANTHROPIC_API_KEY=your-key
   ```

3. **Start the server:**

   ```bash
   pnpm dev
   ```

   The API will be available at `http://localhost:3001`

4. **Configure your v0 client:**

   In your v0 client (classic-v0, simple-v0, or v0-clone), set:

   ```env
   V0_API_URL=http://localhost:3001/api
   ```

## Supported Models

This backend uses the [Vercel AI Gateway](https://ai-gateway.vercel.sh) format, supporting any model:

| Provider  | Model Examples                                           |
| --------- | -------------------------------------------------------- |
| Google    | `google/gemini-2.0-flash`, `google/gemini-1.5-pro`       |
| OpenAI    | `openai/gpt-4o`, `openai/gpt-4o-mini`                    |
| Anthropic | `anthropic/claude-3-5-sonnet`, `anthropic/claude-3-opus` |

Change the model via environment variable:

```env
AI_MODEL=openai/gpt-4o
```

## API Endpoints

| Method | Endpoint              | Description                     |
| ------ | --------------------- | ------------------------------- |
| POST   | `/api/chat`           | Create new chat or send message |
| GET    | `/api/chats`          | List all chats                  |
| GET    | `/api/chats/[chatId]` | Get chat by ID                  |
| DELETE | `/api/chats/[chatId]` | Delete chat                     |
| POST   | `/api/chat/fork`      | Fork an existing chat           |
| GET    | `/api/user`           | Get user info                   |

## Architecture

```
v0-ai-backend/
├── app/
│   ├── api/
│   │   ├── chat/
│   │   │   ├── route.ts      # Main chat endpoint
│   │   │   └── fork/
│   │   │       └── route.ts  # Fork endpoint
│   │   ├── chats/
│   │   │   ├── route.ts      # List chats
│   │   │   └── [chatId]/
│   │   │       └── route.ts  # Chat operations
│   │   └── user/
│   │       └── route.ts      # User info
│   ├── layout.tsx
│   └── page.tsx              # Status page
└── lib/
    └── v0-config.ts          # AI configuration
```

## Customization

### Custom System Prompt

```env
V0_SYSTEM_PROMPT="You are a specialized React developer..."
```

### Custom Model Configuration

Edit `lib/v0-config.ts`:

```typescript
const config: V0AIApiConfig = {
  model: {
    model: 'google/gemini-2.0-flash',
    maxTokens: 8192,
    temperature: 0.7,
  },
  // Add custom system prompt
  systemPrompt: 'Your custom prompt here',
}
```

### Dynamic Model Selection

Select model based on request:

```typescript
const config: V0AIApiConfig = {
  model: (request) => {
    // Use more powerful model for complex requests
    if (request.message.length > 500) {
      return { model: 'google/gemini-1.5-pro' }
    }
    return { model: 'google/gemini-2.0-flash' }
  },
}
```

## Deployment

Deploy to Vercel:

```bash
vercel
```

Or any other platform that supports Next.js.

## License

Apache-2.0
