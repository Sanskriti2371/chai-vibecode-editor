const DEFAULT_LOCAL_OLLAMA_URL = "http://localhost:11434";
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const AI_TIMEOUT_MS = 30_000;

/** Error raised when the configured AI provider is missing or unreachable. */
export class OllamaUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OllamaUnavailableError";
  }
}

export type AIProvider = "gemini" | "ollama";

function isProductionEnvironment(): boolean {
  return process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
}

/**
 * Resolves the Ollama base URL from `OLLAMA_URL`, falling back to localhost
 * only in non-production environments.
 */
export function getOllamaBaseUrl(): string | null {
  const isProduction = isProductionEnvironment();
  const configured = process.env.OLLAMA_URL?.trim();

  if (configured) {
    const normalized = configured.replace(/\/+$/, "");
    if (
      isProduction &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(normalized)
    ) {
      return null;
    }
    return normalized;
  }

  if (!isProduction) {
    return DEFAULT_LOCAL_OLLAMA_URL;
  }

  return null;
}

/**
 * Selects the AI provider:
 * - Production (or Vercel): Gemini when `GEMINI_API_KEY` is configured, else remote `OLLAMA_URL`.
 * - Local development: Ollama by default (`codellama:latest`), unless `AI_PROVIDER=gemini` with `GEMINI_API_KEY`.
 */
export function resolveAIProvider(): AIProvider {
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  const requestedProvider = process.env.AI_PROVIDER?.trim().toLowerCase();

  if (isProductionEnvironment()) {
    if (hasGeminiKey) {
      return "gemini";
    }
    if (getOllamaBaseUrl()) {
      return "ollama";
    }
    throw new OllamaUnavailableError(
      "AI service is not configured: set GEMINI_API_KEY or a remote OLLAMA_URL"
    );
  }

  if (requestedProvider === "gemini" && hasGeminiKey) {
    return "gemini";
  }

  return "ollama";
}

export interface OllamaGeneratePayload {
  model: string;
  prompt: string;
  stream?: boolean;
  options?: {
    temperature?: number;
    max_tokens?: number;
    top_p?: number;
  };
}

interface GeminiGenerateResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

async function postJson<T>(
  url: string,
  headers: Record<string, string>,
  body: unknown,
  serviceName: string
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Network error";
    throw new OllamaUnavailableError(
      `Unable to reach ${serviceName} service: ${reason}`
    );
  }

  if (!response.ok) {
    throw new OllamaUnavailableError(
      `${serviceName} service error: ${response.status} ${response.statusText}`.trim()
    );
  }

  return (await response.json()) as T;
}

async function generateWithGemini(
  payload: OllamaGeneratePayload
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new OllamaUnavailableError(
      "GEMINI_API_KEY is not configured in this environment"
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const generationConfig: Record<string, number> = {};
  if (payload.options?.temperature !== undefined) {
    generationConfig.temperature = payload.options.temperature;
  }
  if (payload.options?.max_tokens !== undefined) {
    generationConfig.maxOutputTokens = payload.options.max_tokens;
  }
  if (payload.options?.top_p !== undefined) {
    generationConfig.topP = payload.options.top_p;
  }

  const data = await postJson<GeminiGenerateResponse>(
    endpoint,
    { "x-goog-api-key": apiKey },
    {
      contents: [
        {
          parts: [{ text: payload.prompt }],
        },
      ],
      ...(Object.keys(generationConfig).length > 0 && { generationConfig }),
    },
    "Gemini"
  );

  const text = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error("No response from AI model");
  }

  return text;
}

async function generateWithLocalOrRemoteOllama(
  payload: OllamaGeneratePayload
): Promise<string> {
  const baseUrl = getOllamaBaseUrl();
  if (!baseUrl) {
    throw new OllamaUnavailableError(
      "OLLAMA_URL is not configured in this environment"
    );
  }

  const data = await postJson<{ response?: unknown }>(
    `${baseUrl}/api/generate`,
    {},
    {
      stream: false,
      ...payload,
    },
    "Ollama"
  );

  if (typeof data?.response !== "string" || !data.response) {
    throw new Error("No response from AI model");
  }

  return data.response;
}

/**
 * Generates AI text using Gemini in production (when `GEMINI_API_KEY` is set)
 * or Ollama in local development by default.
 */
export async function generateWithAI(
  payload: OllamaGeneratePayload
): Promise<string> {
  const provider = resolveAIProvider();
  if (provider === "gemini") {
    return generateWithGemini(payload);
  }
  return generateWithLocalOrRemoteOllama(payload);
}

/**
 * Backwards-compatible alias for `generateWithAI`.
 */
export async function generateWithOllama(
  payload: OllamaGeneratePayload
): Promise<string> {
  return generateWithAI(payload);
}
