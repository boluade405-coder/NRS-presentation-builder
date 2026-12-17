import { z } from 'zod';
import { generateOllamaText, OllamaUnavailableError } from '@/lib/ai/ollama';

const requestSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().trim().min(1).max(4000),
  })).min(1).max(20),
}).strict();

const failure = (error: string, status: number) => (
  Response.json({ success: false, error }, { status })
);

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > 32 * 1024) {
    return failure('The chat request is too large.', 413);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure('The request body must be valid JSON.', 400);
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return failure('Send a message of up to 4,000 characters to continue.', 400);
  }

  const prompt = [
    'You are NRS AI, a helpful assistant that helps NRS staff plan and create clear, accurate presentations.',
    'Respond conversationally and concisely. Ask focused follow-up questions when requirements are unclear.',
    'Do not invent facts, figures, policies, or sources. Clearly flag information that needs verification.',
    'Conversation so far:',
    ...parsed.data.messages.map(({ role, content }) => `${role === 'user' ? 'User' : 'NRS AI'}: ${content}`),
    'NRS AI:',
  ].join('\n\n');

  let reply: string;
  try {
    reply = (await generateOllamaText(prompt)).trim();
  } catch (cause) {
    if (!(cause instanceof OllamaUnavailableError)) throw cause;
    console.error('Ollama chat response failed.', cause.originalError);
    return Response.json(
      { success: false, error: cause.message },
      { status: 503 },
    );
  }

  if (!reply) {
    console.error('Ollama returned an empty chat response.');
    return failure('The AI returned an empty response. Please try again.', 502);
  }

  return Response.json({ success: true, reply });
}
