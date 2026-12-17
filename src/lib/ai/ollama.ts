import { Ollama } from 'ollama';
import { getOllamaConfig } from './model-registry';
export class OllamaUnavailableError extends Error {
  readonly originalError: unknown;

  constructor(model: string, originalError: unknown) {
    super(`Cannot reach Ollama or load model "${model}". Start Ollama and run "ollama pull ${model}".`);
    this.name = 'OllamaUnavailableError';
    this.originalError = originalError;
  }
}
export async function generateOllamaJson(prompt: string, format: object): Promise<string> {
  const { host, model } = getOllamaConfig();
  try {
    const result = await new Ollama({ host }).generate({
      model,
      prompt,
      format,
      stream: false,
    });
    return result.response;
  } catch (cause) {
    throw new OllamaUnavailableError(model, cause);
  }
}

export async function generateOllamaText(prompt: string): Promise<string> {
  const { host, model } = getOllamaConfig();
  try {
    const result = await new Ollama({ host }).generate({
      model,
      prompt,
      stream: false,
    });
    return result.response;
  } catch (cause) {
    throw new OllamaUnavailableError(model, cause);
  }
}
