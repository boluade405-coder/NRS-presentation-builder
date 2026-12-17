'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUp, LoaderCircle, MessageSquare, Sparkles } from 'lucide-react';
import {
  getAiChatSession,
  saveAiChatSession,
  type AiChatSession,
  type ChatMessage,
} from '@/data/aiChatSessions';

const requestAssistantReply = async (session: AiChatSession): Promise<AiChatSession> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15_000);
  const unreadableResponseError = new Error('The AI service returned an unreadable response. Please try again.');
  let response: Response;
  let payload: unknown;

  try {
    response = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: session.messages.slice(-20).map(({ role, content }) => ({ role, content })),
      }),
      signal: controller.signal,
    });

    if (response.status === 503) {
      throw new Error('Offline');
    }

    try {
      payload = await response.json();
    } catch {
      if (controller.signal.aborted) throw new Error('Offline');
      throw unreadableResponseError;
    }
  } catch (cause) {
    if (cause === unreadableResponseError) throw cause;
    throw new Error('Offline');
  } finally {
    clearTimeout(timeoutId);
  }

  if (
    !response.ok
    || typeof payload !== 'object'
    || payload === null
    || !('success' in payload)
    || payload.success !== true
    || !('reply' in payload)
    || typeof payload.reply !== 'string'
  ) {
    const message = typeof payload === 'object'
      && payload !== null
      && 'error' in payload
      && typeof payload.error === 'string'
      ? payload.error
      : 'The AI service could not complete this request. Please try again.';
    throw new Error(message);
  }

  const now = new Date().toISOString();
  const assistantMessage: ChatMessage = {
    id: crypto.randomUUID(),
    role: 'assistant',
    content: payload.reply,
    createdAt: now,
  };
  const updatedSession = {
    ...session,
    messages: [...session.messages, assistantMessage],
    updatedAt: now,
  };
  return saveAiChatSession(updatedSession);
};

export default function ChatSessionPage({ sessionId }: { sessionId: string }) {
  const navigate = useNavigate();
  const [session, setSession] = useState<AiChatSession | null>(null);
  const [draft, setDraft] = useState('');
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const initialReplyRequested = useRef<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  const generateReply = useCallback(async (currentSession: AiChatSession, keepError = false) => {
    if (!keepError) setError('');
    setIsGenerating(true);
    try {
      const updatedSession = await requestAssistantReply(currentSession);
      setSession(updatedSession);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not get a reply. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  }, []);

  useEffect(() => {
    try {
      const storedSession = getAiChatSession(sessionId);
      if (!storedSession) {
        setError('This chat could not be found in your saved sessions.');
      }
      setSession(storedSession);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load this saved chat.');
    } finally {
      setIsLoadingSession(false);
    }
  }, [sessionId]);

  useEffect(() => {
    if (
      !session
      || session.messages.length !== 1
      || session.messages[0].role !== 'user'
      || initialReplyRequested.current === session.id
    ) return;

    initialReplyRequested.current = session.id;
    void generateReply(session);
  }, [generateReply, session]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [session?.messages.length, isGenerating]);

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || !session || isGenerating) return;

    const now = new Date().toISOString();
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      createdAt: now,
    };
    const updatedSession = {
      ...session,
      title: session.messages.length === 0 ? content.slice(0, 60) : session.title,
      messages: [...session.messages, userMessage],
      updatedAt: now,
    };

    setError('');
    try {
      saveAiChatSession(updatedSession);
      setSession(updatedSession);
      setDraft('');
      if (composerRef.current) composerRef.current.style.height = 'auto';
      await generateReply(updatedSession);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save your message.');
    }
  };

  const retryReply = () => {
    if (session?.messages.at(-1)?.role === 'user' && !isGenerating) {
      void generateReply(session, true);
    }
  };

  if (isLoadingSession) {
    return <div className="flex h-full items-center justify-center text-sm text-gray-500">Loading saved chat...</div>;
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-white" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      <header className="flex shrink-0 items-center gap-3 border-b border-gray-100 px-5 py-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900"
          aria-label="Back to home"
        >
          <ArrowLeft size={17} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold text-gray-900">{session?.title ?? 'Saved chat'}</h1>
          <p className="text-xs text-gray-400">Your conversation is saved on this device</p>
        </div>
        <MessageSquare size={17} className="text-[#B91C1C]" />
      </header>

      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-5 py-8">
          {session?.messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center pb-12 text-center">
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#B91C1C]">
                <Sparkles size={22} />
              </span>
              <h2 className="text-lg font-semibold text-gray-900">What are we building today?</h2>
              <p className="mt-1 max-w-md text-sm text-gray-500">
                Describe the NRS presentation you need, and we can shape it together.
              </p>
            </div>
          ) : (
            <div className="space-y-7">
              {session?.messages.map(message => (
                <article key={message.id} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {message.role === 'assistant' && (
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#B91C1C]">
                      <Sparkles size={15} />
                    </span>
                  )}
                  <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                    message.role === 'user'
                      ? 'bg-[#B91C1C] text-white'
                      : 'bg-gray-50 text-gray-800'
                  }`}>
                    {message.content}
                  </div>
                </article>
              ))}
              {isGenerating && (
                <div className="flex items-center gap-2 pl-11 text-sm text-gray-500" aria-live="polite">
                  <LoaderCircle size={15} className="animate-spin text-[#B91C1C]" />
                  NRS AI is thinking...
                </div>
              )}
            </div>
          )}

          {error && (
            <div role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
              <p>{error}</p>
              {session?.messages.at(-1)?.role === 'user' && (
                <button
                  type="button"
                  onClick={retryReply}
                  disabled={isGenerating}
                  className="mt-2 inline-flex items-center gap-2 font-semibold underline underline-offset-2 disabled:cursor-not-allowed"
                >
                  {isGenerating ? (
                    <>
                      <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />
                      Trying again...
                    </>
                  ) : 'Try again'}
                </button>
              )}
              {!session && (
                <button type="button" onClick={() => navigate('/')} className="mt-2 block font-semibold underline underline-offset-2">
                  Return home
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 px-4 pb-5 pt-2">
        <form onSubmit={sendMessage} className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm focus-within:border-gray-300 focus-within:ring-2 focus-within:ring-gray-100">
          <textarea
            ref={composerRef}
            value={draft}
            onChange={event => {
              setDraft(event.target.value);
              event.target.style.height = 'auto';
              event.target.style.height = `${Math.min(event.target.scrollHeight, 180)}px`;
            }}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Message NRS AI..."
            aria-label="Message NRS AI"
            maxLength={4000}
            rows={1}
            disabled={!session || isGenerating}
            className="max-h-44 min-h-10 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!draft.trim() || !session || isGenerating}
            aria-label="Send message"
            className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B91C1C] text-white transition-colors hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
          >
            {isGenerating ? <LoaderCircle size={16} className="animate-spin" /> : <ArrowUp size={17} />}
          </button>
        </form>
        <p className="mt-2 text-center text-[11px] text-gray-400">Saved chats are stored locally in this browser.</p>
      </div>
    </div>
  );
}
