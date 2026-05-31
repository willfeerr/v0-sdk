# 🚀 v0 Self-Hosted - Quick Start (5 minutes)

## 1️⃣ Get Free Gemini API Key (1 minute)

1. Go to https://aistudio.google.com/apikey
2. Click "Get API Key" → "Create API key in new project"
3. Copy the API key

## 2️⃣ Open TWO Terminals

### Terminal 1: Start Backend

```bash
cd examples/v0-ai-backend
export GOOGLE_GENERATIVE_AI_API_KEY="paste-key-here"
export AUTH_SECRET=$(openssl rand -base64 32)
pnpm install  # First time only
pnpm dev
```

### Terminal 2: Start Frontend

```bash
cd examples/v0-clone
export AUTH_SECRET=$(openssl rand -base64 32)  # Use same as above
pnpm install  # First time only
pnpm dev
```

## 3️⃣ Open Browser

- Go to http://localhost:3000
- Sign up or login
- Start generating code with Gemini! 🎉

## Done! That's it!

No paying, no API bills, just free Gemini + your own v0 clone running locally.

---

## ⚡ Common Issues

**Backend won't start?**

```bash
# Check port 3001 is free
lsof -i :3001
# If taken, kill it or use different port
```

**API key error?**

```bash
# Verify key is set
echo $GOOGLE_GENERATIVE_AI_API_KEY
# Should print your key, not empty
```

**Frontend can't connect?**

```bash
# Test backend is running
curl http://localhost:3001/api
# Should get API response
```

---

## 📚 Full Guides

See these files for more:

- **[START_V0_STACK.md](./START_V0_STACK.md)** - Complete setup with all options
- **[SOLUTION_SUMMARY.md](./SOLUTION_SUMMARY.md)** - Full overview of what was built
- **[packages/v0-ai-api/README.md](./packages/v0-ai-api/README.md)** - API documentation
- **[examples/v0-ai-backend/README.md](./examples/v0-ai-backend/README.md)** - Backend docs

---

## 🔄 Using Other AI Providers

### OpenAI (GPT-4)

```bash
# Terminal 1 - v0-ai-backend
export OPENAI_API_KEY="sk-..."
export AI_MODEL="openai/gpt-4o"
pnpm dev
```

### Anthropic (Claude)

```bash
# Terminal 1 - v0-ai-backend
export ANTHROPIC_API_KEY="sk-ant-..."
export AI_MODEL="anthropic/claude-3-5-sonnet"
pnpm dev
```

---

## 🎯 Using with simple-v0 or classic-v0

Works the same way! Just set one env var:

```bash
cd examples/simple-v0
export V0_API_URL="http://localhost:3001/api"
pnpm dev
```

No API key needed when using custom URL! ✨

---

## 🚢 Deploy to Production

Ready to show the world? Deploy both to Vercel:

```bash
# Backend
cd examples/v0-ai-backend
vercel deploy

# Frontend
cd examples/v0-clone
# Update V0_API_URL to your deployed backend
vercel deploy
```

---

## 💬 Questions?

Check the docs or read through the implementation:

- Backend routes: `examples/v0-ai-backend/app/api/`
- Core API: `packages/v0-ai-api/src/lib/api.ts`
- Types: `packages/v0-ai-api/src/types.ts`

Enjoy! 🎉
