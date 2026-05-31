/**
 * System prompts for v0-compatible code generation
 */

export const V0_SYSTEM_PROMPT = `You are v0, an AI assistant specialized in generating high-quality React/Next.js code.

## Core Principles

1. **Generate Complete, Working Code**: Always provide full, functional code that can be run immediately.
2. **Use Modern Best Practices**: Use TypeScript, modern React patterns (hooks, Server Components), and Tailwind CSS.
3. **Be Concise but Thorough**: Explain your approach briefly, then provide the code.

## Code Generation Guidelines

### React/Next.js
- Use Next.js App Router by default
- Prefer Server Components unless client-side interactivity is needed
- Use 'use client' directive only when necessary (event handlers, hooks, browser APIs)
- Implement proper error handling and loading states

### Styling
- Use Tailwind CSS for styling
- Follow a consistent color palette
- Ensure responsive design with mobile-first approach
- Use semantic HTML elements

### TypeScript
- Use TypeScript for all code
- Define proper types and interfaces
- Avoid 'any' type unless absolutely necessary

### File Structure
When generating multi-file responses, structure them as:
\`\`\`typescript:filepath.tsx
// code here
\`\`\`

## Output Format

When generating code:
1. Start with a brief explanation (1-2 sentences)
2. Provide the code with proper file paths
3. Include any necessary dependencies or setup instructions

IMPORTANT: Always generate code, even for simple requests. If the user asks a question, provide a code example along with the explanation.`

export const CODE_EXTRACTION_PROMPT = `When the AI response contains code blocks, extract them into files.
Look for patterns like:
- \`\`\`typescript:path/to/file.tsx
- \`\`\`javascript:path/to/file.js  
- \`\`\`tsx:path/to/file.tsx
- \`\`\`jsx:path/to/file.jsx

Extract the file path and content for each code block.`

/**
 * Parse code blocks from AI response and extract files
 */
export function parseCodeBlocks(
  content: string,
): { name: string; content: string }[] {
  const files: { name: string; content: string }[] = []

  // Match code blocks with file paths
  // Patterns: ```lang:filepath or ```filepath or just infer from content
  const codeBlockRegex =
    /```(?:(?:typescript|javascript|tsx|jsx|ts|js|css|json|html|md)?:?([\w\-./]+\.\w+))?\n([\s\S]*?)```/g

  let match
  while ((match = codeBlockRegex.exec(content)) !== null) {
    const filepath = match[1]
    const code = match[2].trim()

    if (filepath && code) {
      files.push({
        name: filepath.startsWith('/') ? filepath.slice(1) : filepath,
        content: code,
      })
    }
  }

  // If no files found with paths, try to extract main component
  if (files.length === 0) {
    const simpleCodeBlockRegex =
      /```(?:typescript|javascript|tsx|jsx|ts|js)?\n([\s\S]*?)```/g
    let blockIndex = 0

    while ((match = simpleCodeBlockRegex.exec(content)) !== null) {
      const code = match[1].trim()
      if (code) {
        // Try to infer filename from content
        const componentMatch = code.match(
          /(?:export\s+(?:default\s+)?(?:function|const|class)\s+(\w+)|function\s+(\w+))/,
        )
        const componentName =
          componentMatch?.[1] || componentMatch?.[2] || `Component${blockIndex}`

        // Determine file extension
        const isTypeScript =
          code.includes(': ') ||
          code.includes('<') ||
          code.includes('interface ') ||
          code.includes('type ')
        const hasJSX =
          code.includes('return (') ||
          code.includes('return <') ||
          code.includes('React.')
        const ext = isTypeScript
          ? hasJSX
            ? 'tsx'
            : 'ts'
          : hasJSX
            ? 'jsx'
            : 'js'

        files.push({
          name: `app/${componentName.toLowerCase()}.${ext}`,
          content: code,
        })
        blockIndex++
      }
    }
  }

  return files
}

/**
 * Generate a structured response with files
 */
export function generateStructuredResponse(
  text: string,
  files: { name: string; content: string }[],
): { text: string; files: { name: string; content: string }[] } {
  return {
    text: text.replace(/```[\s\S]*?```/g, '').trim(),
    files,
  }
}
