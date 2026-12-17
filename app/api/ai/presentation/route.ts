import { generateOllamaJson, OllamaUnavailableError } from '@/lib/ai/ollama';
import { z } from 'zod';

const briefSchema = z.object({
  topic: z.string().trim().min(1).max(140),
  audience: z.string().trim().max(200),
  purpose: z.enum(['Inform and align', 'Educate', 'Persuade', 'Pitch an idea', 'Report results']),
  slideCount: z.number().int().min(3).max(20),
  tone: z.enum(['Professional', 'Bold', 'Warm', 'Minimal']),
});

const outlineSlideSchema = z.object({
  title: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(1).max(300),
  points: z.array(z.string().trim().min(1).max(180)).length(3),
  imagePrompt: z.string().trim().min(1).max(500),
  imagePlacement: z.enum(['left', 'right', 'background']),
  imageStyle: z.enum(['photorealistic', 'editorial', 'illustration', '3d']),
});

const requestSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('outline'),
    brief: briefSchema,
  }),
  z.object({
    action: z.literal('slides'),
    brief: briefSchema,
    outline: z.array(outlineSlideSchema).min(3).max(20),
  }),
]);

const responseSchema = z.object({
  slides: z.array(outlineSlideSchema).min(3).max(20),
});

const quickOutlineRequestSchema = z.object({
  topic: z.string().trim().min(1).max(140),
  slideCount: z.number().int().min(3).max(20),
}).strict();

const validationDetails = (issues: z.ZodIssue[]) => issues.map(issue => (
  `${issue.path.length ? issue.path.map(String).join('.') : 'request'}: ${issue.message}`
));

const failure = (error: string, status: number, details: string[] = []) => (
  Response.json({ success: false, error, details }, { status })
);

export async function GET() {
  return Response.json({
    success: true,
    endpoint: '/api/ai/presentation',
    method: 'POST',
    description: 'Generate a presentation outline or expand an approved outline into slides.',
    actions: ['outline', 'slides'],
    request: {
      contentType: 'application/json',
      fields: {
        action: 'outline | slides',
        brief: {
          topic: 'string',
          audience: 'string',
          purpose: 'Inform and align | Educate | Persuade | Pitch an idea | Report results',
          slideCount: 'integer from 3 to 20',
          tone: 'Professional | Bold | Warm | Minimal',
        },
        outline: 'required for the slides action',
      },
    },
  });
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > 32 * 1024) {
    return failure('The generation request is too large.', 413, ['Request size must not exceed 32 KB.']);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure('The request body must be valid JSON.', 400, ['Expected a JSON request body.']);
  }

  let input: z.infer<typeof requestSchema>;
  const isQuickOutlineRequest = typeof body === 'object'
    && body !== null
    && !Array.isArray(body)
    && 'topic' in body
    && 'slideCount' in body;

  if (isQuickOutlineRequest) {
    const parsedQuickRequest = quickOutlineRequestSchema.safeParse(body);
    if (!parsedQuickRequest.success) {
      return failure(
        'Check the presentation details and try again.',
        400,
        validationDetails(parsedQuickRequest.error.issues),
      );
    }

    input = {
      action: 'outline',
      brief: {
        ...parsedQuickRequest.data,
        audience: 'a general audience',
        purpose: 'Inform and align',
        tone: 'Professional',
      },
    };
  } else {
    const parsedRequest = requestSchema.safeParse(body);
    if (!parsedRequest.success) {
      return failure(
        'Check the presentation details and try again.',
        400,
        validationDetails(parsedRequest.error.issues),
      );
    }
    input = parsedRequest.data;
  }

  if (input.action === 'slides' && input.outline.length !== input.brief.slideCount) {
    return failure(
      'The outline slide count does not match the presentation brief.',
      400,
      [`Expected ${input.brief.slideCount} outline slides; received ${input.outline.length}.`],
    );
  }

  const audience = input.brief.audience || 'a general audience';
  const prompt = input.action === 'outline'
    ? [
      'Act as a presentation planner. Create a clear, logically ordered presentation outline.',
      `Topic: ${input.brief.topic}`,
      `Audience: ${audience}`,
      `Purpose: ${input.brief.purpose}`,
      `Tone: ${input.brief.tone}`,
      `Return exactly ${input.brief.slideCount} slides, including a title slide.`,
      'Each slide must have a concise title, a one-sentence summary, and exactly 3 concise key points.',
      'For each slide, create an imagePrompt that describes a relevant visual based on that slide purpose. Do not include text to render inside the image.',
      'Choose imagePlacement as left, right, or background. Choose imageStyle as photorealistic, editorial, illustration, or 3d.',
      'Do not invent statistics or present unsupported claims as facts.',
      'Return only JSON matching this shape: {"slides":[{"title":"...","summary":"...","points":["...","...","..."],"imagePrompt":"...","imagePlacement":"right","imageStyle":"photorealistic"}]}',
    ].join('\n')
    : [
      'Act as a presentation slide writer. Expand the user-reviewed outline into concise, useful slide content.',
      `Topic: ${input.brief.topic}`,
      `Audience: ${audience}`,
      `Purpose: ${input.brief.purpose}`,
      `Tone: ${input.brief.tone}`,
      `Return exactly ${input.brief.slideCount} slides and preserve the titles and order from this outline: ${JSON.stringify(input.outline)}`,
      'Keep each summary to one sentence and provide exactly 3 concise key points per slide.',
      'Respect the user-edited outline and preserve its imagePrompt, imagePlacement, and imageStyle values exactly.',
      'Do not invent statistics or present unsupported claims as facts.',
      'Return only JSON matching this shape: {"slides":[{"title":"...","summary":"...","points":["...","...","..."],"imagePrompt":"...","imagePlacement":"right","imageStyle":"photorealistic"}]}',
    ].join('\n');

  const modelOutputSchema = z.object({
    slides: z.array(outlineSlideSchema).length(input.brief.slideCount),
  });

  let generatedText: string;
  try {
    generatedText = await generateOllamaJson(prompt, z.toJSONSchema(modelOutputSchema));
  } catch (cause) {
    if (!(cause instanceof OllamaUnavailableError)) throw cause;
    console.error('Ollama presentation generation failed.', cause.originalError);
    return failure(cause.message, 503, ['Verify Ollama is running and the configured model is installed.']);
  }

  let generatedContent: unknown;
  try {
    generatedContent = JSON.parse(generatedText);
  } catch {
    console.error('Ollama returned invalid JSON for presentation generation.');
    return failure(
      'Ollama returned an invalid response. Please try again.',
      502,
      ['Model output was not valid JSON.'],
    );
  }

  const parsedResponse = responseSchema.safeParse(generatedContent);
  if (!parsedResponse.success) {
    console.error('Ollama returned presentation content that did not match the required slide schema.');
    return failure(
      'Ollama returned incomplete slide content. Please try again.',
      502,
      validationDetails(parsedResponse.error.issues),
    );
  }

  if (parsedResponse.data.slides.length !== input.brief.slideCount) {
    console.error('Ollama returned a presentation with the wrong number of slides.');
    return failure(
      'Ollama returned an unexpected number of slides. Please try again.',
      502,
      [`Expected ${input.brief.slideCount} slides; received ${parsedResponse.data.slides.length}.`],
    );
  }

  const slides = input.action === 'slides'
    ? parsedResponse.data.slides.map((slide, index) => ({
      ...slide,
      imagePrompt: input.outline[index].imagePrompt,
      imagePlacement: input.outline[index].imagePlacement,
      imageStyle: input.outline[index].imageStyle,
    }))
    : parsedResponse.data.slides;

  return Response.json({ success: true, slides });
}
