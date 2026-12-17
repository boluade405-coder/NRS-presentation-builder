const modelRegistry = {
  ollama: {
    defaultHost: 'http://127.0.0.1:11434',
    defaultModel: 'deepseek-r1',
  },
} as const;

export const getOllamaConfig = () => ({
  host: process.env.OLLAMA_HOST?.trim() || modelRegistry.ollama.defaultHost,
  model: process.env.OLLAMA_MODEL?.trim() || modelRegistry.ollama.defaultModel,
});
