/**
 * V0 AI Backend - API Status Page
 */

export default function Home() {
  return (
    <div
      style={{
        fontFamily: 'system-ui, sans-serif',
        maxWidth: '800px',
        margin: '0 auto',
        padding: '40px 20px',
      }}
    >
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>V0 AI Backend</h1>
      <p style={{ color: '#666', marginBottom: '2rem' }}>
        Self-hosted v0-compatible API using AI SDK
      </p>

      <div
        style={{
          background: '#f0fdf4',
          border: '1px solid #bbf7d0',
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '2rem',
        }}
      >
        <strong style={{ color: '#166534' }}>API is running</strong>
        <p style={{ color: '#15803d', margin: '8px 0 0' }}>
          Configure your v0 client to use this backend at port 3001
        </p>
      </div>

      <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
        Available Endpoints
      </h2>

      <div
        style={{ background: '#f8fafc', borderRadius: '8px', padding: '16px' }}
      >
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          <li style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
            <code
              style={{
                background: '#e2e8f0',
                padding: '2px 6px',
                borderRadius: '4px',
              }}
            >
              POST /api/chat
            </code>
            <span style={{ marginLeft: '12px', color: '#64748b' }}>
              Create new chat or send message
            </span>
          </li>
          <li style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
            <code
              style={{
                background: '#e2e8f0',
                padding: '2px 6px',
                borderRadius: '4px',
              }}
            >
              GET /api/chats
            </code>
            <span style={{ marginLeft: '12px', color: '#64748b' }}>
              List all chats
            </span>
          </li>
          <li style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
            <code
              style={{
                background: '#e2e8f0',
                padding: '2px 6px',
                borderRadius: '4px',
              }}
            >
              GET /api/chats/[chatId]
            </code>
            <span style={{ marginLeft: '12px', color: '#64748b' }}>
              Get chat by ID
            </span>
          </li>
          <li style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
            <code
              style={{
                background: '#e2e8f0',
                padding: '2px 6px',
                borderRadius: '4px',
              }}
            >
              DELETE /api/chats/[chatId]
            </code>
            <span style={{ marginLeft: '12px', color: '#64748b' }}>
              Delete chat
            </span>
          </li>
          <li style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
            <code
              style={{
                background: '#e2e8f0',
                padding: '2px 6px',
                borderRadius: '4px',
              }}
            >
              POST /api/chat/fork
            </code>
            <span style={{ marginLeft: '12px', color: '#64748b' }}>
              Fork an existing chat
            </span>
          </li>
          <li style={{ padding: '8px 0' }}>
            <code
              style={{
                background: '#e2e8f0',
                padding: '2px 6px',
                borderRadius: '4px',
              }}
            >
              GET /api/user
            </code>
            <span style={{ marginLeft: '12px', color: '#64748b' }}>
              Get user info
            </span>
          </li>
        </ul>
      </div>

      <h2 style={{ fontSize: '1.25rem', margin: '2rem 0 1rem' }}>
        Configuration
      </h2>

      <p style={{ color: '#666', marginBottom: '1rem' }}>
        Set the following environment variables:
      </p>

      <pre
        style={{
          background: '#1e293b',
          color: '#e2e8f0',
          padding: '16px',
          borderRadius: '8px',
          overflow: 'auto',
        }}
      >
        {`# For Gemini (free tier available)
GOOGLE_GENERATIVE_AI_API_KEY=your-key

# Or for OpenAI
OPENAI_API_KEY=your-key

# Or for Anthropic  
ANTHROPIC_API_KEY=your-key

# Optional: Change model (default: google/gemini-2.0-flash)
AI_MODEL=google/gemini-2.0-flash`}
      </pre>

      <h2 style={{ fontSize: '1.25rem', margin: '2rem 0 1rem' }}>
        Usage with v0 Clients
      </h2>

      <p style={{ color: '#666', marginBottom: '1rem' }}>
        Point your v0 client to this backend:
      </p>

      <pre
        style={{
          background: '#1e293b',
          color: '#e2e8f0',
          padding: '16px',
          borderRadius: '8px',
          overflow: 'auto',
        }}
      >
        {`# In your .env or .env.local
V0_API_URL=http://localhost:3001/api`}
      </pre>
    </div>
  )
}
