export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
}

export interface AiChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export const AI_CHAT_SESSIONS_UPDATED_EVENT = 'nrs-ai-chat-sessions-updated';

const STORAGE_KEY = 'nrs-ai-chat-sessions';

const isChatMessage = (value: unknown): value is ChatMessage => (
  typeof value === 'object'
  && value !== null
  && typeof (value as Record<string, unknown>).id === 'string'
  && ((value as Record<string, unknown>).role === 'user' || (value as Record<string, unknown>).role === 'assistant')
  && typeof (value as Record<string, unknown>).content === 'string'
  && typeof (value as Record<string, unknown>).createdAt === 'string'
);

const isAiChatSession = (value: unknown): value is AiChatSession => {
  if (typeof value !== 'object' || value === null) return false;
  const session = value as Record<string, unknown>;
  return (
    typeof session.id === 'string'
    && typeof session.title === 'string'
    && typeof session.createdAt === 'string'
    && typeof session.updatedAt === 'string'
    && Array.isArray(session.messages)
    && session.messages.every(isChatMessage)
  );
};

export function readAiChatSessions(): AiChatSession[] {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === null) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error('Saved chats could not be read because the stored data is invalid.');
  }

  if (!Array.isArray(parsed) || !parsed.every(isAiChatSession)) {
    throw new Error('Saved chats contain invalid data and could not be loaded.');
  }

  return parsed.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export function getAiChatSession(id: string): AiChatSession | null {
  return readAiChatSessions().find(session => session.id === id) ?? null;
}

export function saveAiChatSession(session: AiChatSession): AiChatSession {
  const sessions = readAiChatSessions();
  const existingIndex = sessions.findIndex(item => item.id === session.id);
  if (existingIndex === -1) {
    sessions.unshift(session);
  } else {
    sessions[existingIndex] = session;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  window.dispatchEvent(new Event(AI_CHAT_SESSIONS_UPDATED_EVENT));
  return session;
}

export function createAiChatSession(initialPrompt = ''): AiChatSession {
  const now = new Date().toISOString();
  const prompt = initialPrompt.trim();
  const session: AiChatSession = {
    id: crypto.randomUUID(),
    title: prompt ? prompt.slice(0, 60) : 'New chat',
    createdAt: now,
    updatedAt: now,
    messages: prompt
      ? [{
        id: crypto.randomUUID(),
        role: 'user',
        content: prompt,
        createdAt: now,
      }]
      : [],
  };
  return saveAiChatSession(session);
}
