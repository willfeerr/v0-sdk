# 🚀 Starting the v0 Local Stack

## Prerequisites

1. **Get your API key** from Google AI Studio (free!):
   - Visit: https://aistudio.google.com/apikey
   - Copy your API key

2. **Set environment variables**:
   ```bash
   export GOOGLE_GENERATIVE_AI_API_KEY="your_api_key_here"
   export AUTH_SECRET=$(openssl rand -base64 32)  # Auto-generate secret
   ```

## Quick Start (2 Terminal Windows)

### Terminal 1: Start the v0 AI Backend

```bash
cd examples/v0-ai-backend
pnpm install  # Only needed first time
pnpm dev      # Runs on http://localhost:3001
```

### Terminal 2: Start v0-Clone

```bash
cd examples/v0-clone
pnpm install  # Only needed first time
pnpm dev      # Runs on http://localhost:3000
```

## ✅ Verify Everything is Running

1. **Backend API**: http://localhost:3001/api/chat (should show API info)
2. **Frontend**: http://localhost:3000 (should load v0-clone)

## 🎯 How It Works

- **v0-ai-backend** (port 3001): Uses Gemini API to generate code, compatible with v0 API
- **v0-clone** (port 3000): Full-featured v0 clone that uses your local backend
- **No paid API keys needed**: Just use your free Gemini key!

## Environment Variables

### v0-ai-backend (.env.local)

```
GOOGLE_GENERATIVE_AI_API_KEY=your_key
AI_MODEL=gemini-2.0-flash
PORT=3001
NODE_ENV=development
```

### v0-clone (.env.local)

```
V0_API_URL=http://localhost:3001/api
AUTH_SECRET=your_secret
POSTGRES_URL=your_postgres_url
```

## Alternative AI Providers

### OpenAI

```bash
export OPENAI_API_KEY="sk-..."
# Update v0-ai-backend/.env.local:
# AI_MODEL=openai/gpt-4o
```

### Anthropic Claude

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
# Update v0-ai-backend/.env.local:
# AI_MODEL=anthropic/claude-3-5-sonnet
```

## 🛠️ Troubleshooting

**Backend not starting?**

- Make sure port 3001 is not in use: `lsof -i :3001`
- Check env variables are set: `echo $GOOGLE_GENERATIVE_AI_API_KEY`

**Frontend can't connect to backend?**

- Verify backend is running: `curl http://localhost:3001/api`
- Check V0_API_URL in v0-clone/.env.local is set to `http://localhost:3001/api`

**Gemini API errors?**

- Verify API key is valid at https://aistudio.google.com/apikey
- Check you have API access enabled in Google Cloud Console

## 📖 What's New

This v0 stack includes:

- ✅ **@v0-sdk/ai-api** - Reusable API package for any v0 client
- ✅ **v0-ai-backend** - Ready-to-run backend with Gemini/OpenAI/Claude support
- ✅ **v0-clone** - Full-featured UI with auth, chat history, and more
- ✅ **Zero dependencies on paid v0 API** - Everything runs locally!
