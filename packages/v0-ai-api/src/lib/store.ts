/**
 * In-memory chat store for development/testing
 * For production, implement ChatStore interface with a real database
 */

import type {
  ChatDetail,
  ChatSummary,
  ChatStore,
  ProjectDetail,
} from '../types'

export class InMemoryStore implements ChatStore {
  private chats: Map<string, ChatDetail> = new Map()
  private projects: Map<string, ProjectDetail> = new Map()

  async getChat(chatId: string): Promise<ChatDetail | null> {
    return this.chats.get(chatId) || null
  }

  async saveChat(chat: ChatDetail): Promise<void> {
    this.chats.set(chat.id, chat)

    // Update project if exists
    if (chat.projectId) {
      const project = this.projects.get(chat.projectId)
      if (project) {
        const chatSummary = this.chatToSummary(chat)
        const existingIndex = project.chats.findIndex((c) => c.id === chat.id)
        if (existingIndex >= 0) {
          project.chats[existingIndex] = chatSummary
        } else {
          project.chats.push(chatSummary)
        }
        this.projects.set(chat.projectId, project)
      }
    }
  }

  async deleteChat(chatId: string): Promise<void> {
    const chat = this.chats.get(chatId)
    if (chat?.projectId) {
      const project = this.projects.get(chat.projectId)
      if (project) {
        project.chats = project.chats.filter((c) => c.id !== chatId)
        this.projects.set(chat.projectId, project)
      }
    }
    this.chats.delete(chatId)
  }

  async listChats(options?: {
    limit?: number
    cursor?: string
  }): Promise<ChatSummary[]> {
    const allChats = Array.from(this.chats.values()).sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )

    const limit = options?.limit || 20
    let startIndex = 0

    if (options?.cursor) {
      const cursorIndex = allChats.findIndex((c) => c.id === options.cursor)
      if (cursorIndex >= 0) {
        startIndex = cursorIndex + 1
      }
    }

    return allChats
      .slice(startIndex, startIndex + limit)
      .map(this.chatToSummary)
  }

  async getProject(projectId: string): Promise<ProjectDetail | null> {
    return this.projects.get(projectId) || null
  }

  async saveProject(project: ProjectDetail): Promise<void> {
    this.projects.set(project.id, project)
  }

  private chatToSummary(chat: ChatDetail): ChatSummary {
    return {
      id: chat.id,
      object: 'chat',
      name: chat.name,
      privacy: chat.privacy,
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt,
      latestVersion: chat.latestVersion
        ? {
            id: chat.latestVersion.id,
            status: chat.latestVersion.status,
            createdAt: chat.latestVersion.createdAt,
          }
        : undefined,
    }
  }

  // Utility methods for testing
  clear(): void {
    this.chats.clear()
    this.projects.clear()
  }

  getChatCount(): number {
    return this.chats.size
  }
}

// Singleton instance for simple usage
let defaultStore: InMemoryStore | null = null

export function getDefaultStore(): InMemoryStore {
  if (!defaultStore) {
    defaultStore = new InMemoryStore()
  }
  return defaultStore
}
