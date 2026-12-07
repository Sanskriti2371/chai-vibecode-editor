const DEFAULT_LOCAL_OLLAMA_URL = "http://localhost:11434";
const OLLAMA_TIMEOUT_MS = 30_000;

/** Error raised when the configured Ollama endpoint is missing or unreachable. */
export class OllamaUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OllamaUnavailableError";
  }
}

/**
 * Resolves the Ollama base URL from `OLLAMA_URL`, falling back to localhost
 * only in non-production environments.
 */
export function getOllamaBaseUrl(): string | null {
  const isProduction =
    process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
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

/**
 * Calls the Ollama `/api/generate` endpoint and returns the generated response text.
 * Throws `OllamaUnavailableError` when the endpoint is unconfigured or unreachable.
 */
export async function generateWithOllama(
  payload: OllamaGeneratePayload
): Promise<string> {
  const baseUrl = getOllamaBaseUrl();
  if (!baseUrl) {
    throw new OllamaUnavailableError(
      "OLLAMA_URL is not configured in this environment"
    );
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        stream: false,
        ...payload,
      }),
      signal: AbortSignal.timeout(OLLAMA_TIMEOUT_MS),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Network error";
    throw new OllamaUnavailableError(
      `Unable to reach Ollama service: ${reason}`
    );
  }

  if (!response.ok) {
    throw new OllamaUnavailableError(
      `Ollama service error: ${response.status} ${response.statusText}`.trim()
    );
  }

  const data = (await response.json()) as { response?: unknown };
  if (typeof data?.response !== "string" || !data.response) {
    throw new Error("No response from AI model");
  }

  return data.response;
}
