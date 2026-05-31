# v0 Self-Hosted Solution - Complete Implementation

## 📋 Overview

You now have a **complete, free, self-hosted alternative to the official v0 API** that works with any v0 client (classic-v0, simple-v0, v0-clone) and supports any AI provider via Vercel AI SDK.

**No more expensive v0 API bills!** Use Gemini's free tier instead.

## 🎯 What Was Created

### 1. Core Package: `@v0-sdk/ai-api`

**Location:** `/packages/v0-ai-api/`

A reusable, production-ready TypeScript package that implements the v0 API specification using Vercel's AI SDK.

**Key Features:**

- ✅ Complete v0 API compatibility (chat, messages, versioning, code extraction)
- ✅ Streaming responses for real-time updates
- ✅ Pluggable chat persistence (memory, database, etc.)
- ✅ Multi-provider support (Gemini, OpenAI, Claude, DeepInfra)
- ✅ Customizable system prompts
- ✅ Next.js integration with pre-built handlers
- ✅ Full TypeScript types

**Files:**

```
src/
├── types.ts              # Complete type definitions
├── lib/
│   ├── api.ts           # Core V0AIApi class (600+ lines)
│   ├── prompts.ts       # System prompt & code parsing
│   └── store.ts         # Chat persistence interface
├── index.ts             # Main exports
├── next.ts              # Next.js handlers
└── README.md & IMPLEMENTATION.md
```

### 2. Ready-to-Run Backend: `v0-ai-backend`

**Location:** `/examples/v0-ai-backend/`

A complete Next.js application that runs the v0 API on your local machine using Gemini (or any AI provider).

**Routes Implemented:**

- `POST /api/chat` - Create chat or send message (streaming)
- `GET /api/chats` - List all chats
- `GET /api/chats/[chatId]` - Get specific chat
- `DELETE /api/chats/[chatId]` - Delete chat
- `POST /api/chat/fork` - Fork a chat
- `GET /api/user` - User info endpoint
- `GET /` - Status page with configuration instructions

**Setup:**

```bash
cd examples/v0-ai-backend
export GOOGLE_GENERATIVE_AI_API_KEY="your-key"
pnpm install && pnpm dev
# Runs on http://localhost:3001
```

### 3. Updated Examples

All three existing examples now support self-hosted mode:

**v0-clone** (`/examples/v0-clone/`)

- ✅ Supports `V0_API_URL` environment variable
- ✅ Works without `V0_API_KEY` when using self-hosted backend
- ✅ Updated `env-check.ts` to make API key optional
- ✅ Full v0 clone with auth, database, chat history

**simple-v0** (`/examples/simple-v0/`)

- ✅ Can use self-hosted backend
- ✅ Documentation updated with setup instructions

**classic-v0** (`/examples/classic-v0/`)

- ✅ Can use self-hosted backend
- ✅ Documentation updated with setup instructions

### 4. Documentation

**Startup Guide:** `/START_V0_STACK.md`

- Step-by-step instructions to run both backend and frontend
- Environment variable setup
- Troubleshooting guide
- Support for multiple AI providers

**Implementation Guide:** `/packages/v0-ai-api/IMPLEMENTATION.md`

- Architecture overview
- How to extend the API
- Custom chat store example
- Testing guide
- Migration from official v0 API

**Main README:** `/README.md`

- Updated with self-hosted section
- New quick start guide
- Links to all resources

## 🚀 How to Use Right Now

### Step 1: Get Free Gemini API Key

1. Visit https://aistudio.google.com/apikey
2. Click "Get API Key"
3. Create new API key (takes 1 minute, completely free)

### Step 2: Start the Backend

```bash
cd examples/v0-ai-backend
export GOOGLE_GENERATIVE_AI_API_KEY="paste-your-key-here"
export AUTH_SECRET=$(openssl rand -base64 32)
pnpm install && pnpm dev
```

### Step 3: Start the Frontend (in another terminal)

```bash
cd examples/v0-clone
pnpm dev
```

### Step 4: Open in Browser

Open http://localhost:3000 and start generating code with Gemini!

## ⚙️ Architecture

```
Your Browser (localhost:3000)
         ↓
    v0-clone App
         ↓
  v0-sdk Client
         ↓
   V0_API_URL = http://localhost:3001/api
         ↓
  v0-ai-backend (Next.js)
         ↓
  @v0-sdk/ai-api (Core Package)
         ↓
  AI SDK (Vercel)
         ↓
  Gemini API (Free Tier!)
```

## 🔧 Configuration

### v0-ai-backend (.env.local)

```env
# Required: Choose one AI provider
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_key      # Free tier available
# OR
OPENAI_API_KEY=your_openai_key
# OR
ANTHROPIC_API_KEY=your_anthropic_key

# Optional: Model selection (defaults to gemini-2.0-flash)
AI_MODEL=google/gemini-2.0-flash

# Server
PORT=3001
NODE_ENV=development
```

### v0-clone (.env.local)

```env
# Use self-hosted backend
V0_API_URL=http://localhost:3001/api

# Authentication (generate new: openssl rand -base64 32)
AUTH_SECRET=your_auth_secret

# Database (from Supabase or other)
POSTGRES_URL=your_postgres_url
```

## 📊 Comparison

| Feature            | Official v0   | Self-Hosted              |
| ------------------ | ------------- | ------------------------ |
| Cost               | $$ (paid API) | FREE (with your API key) |
| Gemini Support     | ❌ No         | ✅ Yes (free tier)       |
| Data Privacy       | Cloud         | Local                    |
| Setup Time         | Minutes       | 5 minutes                |
| Customization      | Limited       | Full control             |
| v0-clone Support   | ✅            | ✅                       |
| simple-v0 Support  | ✅            | ✅                       |
| classic-v0 Support | ✅            | ✅                       |

## 🎁 Bonus: Alternative AI Providers

### OpenAI (GPT-4)

```bash
export OPENAI_API_KEY="sk-..."
# Update v0-ai-backend/.env.local:
# AI_MODEL=openai/gpt-4o
```

### Anthropic (Claude)

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
# Update v0-ai-backend/.env.local:
# AI_MODEL=anthropic/claude-3-5-sonnet
```

### Google Gemini (Recommended - Free!)

```bash
export GOOGLE_GENERATIVE_AI_API_KEY="..."
# Update v0-ai-backend/.env.local:
# AI_MODEL=google/gemini-2.0-flash
```

## 🔒 Security Notes

1. **API Keys**: Never commit `.env.local` files with real API keys
2. **CORS**: By default, the API accepts requests from localhost
3. **Rate Limiting**: Use Redis/Upstash for production rate limiting
4. **Database**: Use your own database with RLS policies for user isolation

## 🚀 Production Deployment

To deploy v0-ai-backend to production:

```bash
# Deploy backend to Vercel
cd examples/v0-ai-backend
vercel deploy

# Update v0-clone to use production URL
V0_API_URL=https://your-backend.vercel.app/api
vercel deploy
```

## 📚 File Structure

```
v0-sdk (root)
├── packages/
│   ├── v0-sdk/              # SDK package
│   ├── react/               # React components
│   ├── ai-tools/            # AI tools
│   └── v0-ai-api/           # ✨ NEW! Core API package
│
├── examples/
│   ├── classic-v0/          # ✨ Updated to use custom API
│   ├── simple-v0/           # ✨ Updated to use custom API
│   ├── v0-clone/            # ✨ Updated to use custom API
│   └── v0-ai-backend/       # ✨ NEW! Self-hosted backend
│
├── START_V0_STACK.md        # ✨ NEW! Quick start guide
├── SOLUTION_SUMMARY.md      # ✨ This file!
└── README.md                # ✨ Updated with self-hosted section
```

## 🐛 Troubleshooting

**Backend won't start?**

```bash
# Check port 3001 is free
lsof -i :3001
# Kill process if needed
kill -9 <PID>
```

**API key errors?**

```bash
# Verify env var is set
echo $GOOGLE_GENERATIVE_AI_API_KEY
# Should output your key, not empty
```

**Frontend can't connect?**

```bash
# Test backend is running
curl http://localhost:3001/api/health
# Should show API info
```

## 🎯 Next Steps

1. ✅ Start using the self-hosted stack right now!
2. 📦 Consider deploying to production (Vercel, AWS, etc.)
3. 🗄️ Set up persistent database (Supabase recommended)
4. 🔐 Add user authentication and data isolation
5. 📊 Monitor API usage and costs

## 📖 Additional Resources

- [START_V0_STACK.md](./START_V0_STACK.md) - Detailed setup guide
- [packages/v0-ai-api/README.md](./packages/v0-ai-api/README.md) - API documentation
- [packages/v0-ai-api/IMPLEMENTATION.md](./packages/v0-ai-api/IMPLEMENTATION.md) - Implementation details
- [examples/v0-ai-backend/README.md](./examples/v0-ai-backend/README.md) - Backend documentation
- [Vercel AI SDK Docs](https://sdk.vercel.ai)
- [Google AI Studio](https://aistudio.google.com)

## 🎉 Summary

You now have:

- ✅ A complete v0 API replacement
- ✅ Support for any v0 client (classic-v0, simple-v0, v0-clone)
- ✅ Support for any AI provider (Gemini, OpenAI, Claude)
- ✅ Zero cost using free Gemini tier
- ✅ Full control and customization
- ✅ Ready to deploy to production

**Start generating code for free right now!**

```bash
cd examples/v0-ai-backend
export GOOGLE_GENERATIVE_AI_API_KEY="your-key"
pnpm dev
```

Happy coding! 🚀
