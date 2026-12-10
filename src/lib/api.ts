import { randomUuid } from '@/lib/uuid';
import { supabase } from '@/lib/supabase';

const DEFAULT_API_BASE_URL = 'https://campuscrack.com.ng';
const REQUEST_TIMEOUT_MS = 125_000;
const MAX_GET_RETRIES = 2;
const RETRYABLE_STATUS_CODES = new Set([502, 503, 504]);

export type ApiErrorCode =
  | 'UNAUTHORIZED'
  | 'PAYWALL'
  | 'PAYLOAD_TOO_LARGE'
  | 'TIMEOUT'
  | 'NETWORK'
  | 'HTTP_ERROR';

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status?: number;
  readonly details?: unknown;

  constructor(code: ApiErrorCode, message: string, status?: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = 'Your session has expired. Please sign in again.', details?: unknown) {
    super('UNAUTHORIZED', message, 401, details);
    this.name = 'UnauthorizedError';
  }
}

export class PaywallError extends ApiError {
  constructor(
    message = 'You have reached your free limit. Upgrade your CampusCrack plan to continue.',
    details?: unknown
  ) {
    super('PAYWALL', message, 402, details);
    this.name = 'PaywallError';
  }
}

export class PayloadTooLargeError extends ApiError {
  constructor(
    message = 'The uploaded file or request is too large. Please try a smaller file.',
    details?: unknown
  ) {
    super('PAYLOAD_TOO_LARGE', message, 413, details);
    this.name = 'PayloadTooLargeError';
  }
}

export class ApiTimeoutError extends ApiError {
  constructor(message = 'The request timed out after 125 seconds. Please try again.') {
    super('TIMEOUT', message);
    this.name = 'ApiTimeoutError';
  }
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

function getBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  return (configured || DEFAULT_API_BASE_URL).replace(/\/+$/, '');
}

function mapStatusToError(status: number, payload: unknown): ApiError {
  const serverMessage =
    payload &&
    typeof payload === 'object' &&
    'error' in payload &&
    typeof (payload as { error?: unknown }).error === 'string'
      ? (payload as { error: string }).error
      : undefined;

  if (status === 401) {
    return new UnauthorizedError(serverMessage, payload);
  }
  if (status === 402) {
    return new PaywallError(serverMessage, payload);
  }
  if (status === 413) {
    return new PayloadTooLargeError(serverMessage, payload);
  }

  return new ApiError(
    'HTTP_ERROR',
    serverMessage || `Request failed with status ${status}.`,
    status,
    payload
  );
}

async function parseResponseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  try {
    const text = await response.text();
    return text || null;
  } catch {
    return null;
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Typed fetch wrapper for CampusCrack backend APIs.
 * - Attaches Authorization: Bearer <access_token>
 * - Sends a fresh requestId (UUID) on every POST
 * - Enforces a 125s timeout
 * - Retries only safe GET requests on transient network/5xx errors
 * - Maps 401, 402, and 413 into typed errors with friendly messages
 */
export async function apiFetch<TResponse>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<TResponse> {
  const method = options.method ?? 'GET';
  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${getBaseUrl()}${normalizedPath}`;

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...options.headers,
  };

  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`;
  }

  let serializedBody: BodyInit | undefined;
  if (method === 'POST') {
    const requestId = randomUuid();
    headers['X-Request-Id'] = requestId;

    if (options.body instanceof FormData) {
      serializedBody = options.body;
    } else if (options.body !== undefined) {
      headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
      const payload =
        typeof options.body === 'object' && options.body !== null && !Array.isArray(options.body)
          ? { requestId, ...(options.body as Record<string, unknown>) }
          : options.body;
      serializedBody = JSON.stringify(payload);
    } else {
      headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
      serializedBody = JSON.stringify({ requestId });
    }
  } else if (options.body !== undefined) {
    if (options.body instanceof FormData) {
      serializedBody = options.body;
    } else {
      headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
      serializedBody = JSON.stringify(options.body);
    }
  }

  const maxAttempts = method === 'GET' ? MAX_GET_RETRIES + 1 : 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: serializedBody,
        signal: controller.signal,
      });

      const payload = await parseResponseBody(response);

      if (!response.ok) {
        if (method === 'GET' && RETRYABLE_STATUS_CODES.has(response.status) && attempt < maxAttempts) {
          await delay(400 * attempt);
          continue;
        }
        throw mapStatusToError(response.status, payload);
      }

      return payload as TResponse;
    } catch (err) {
      if (err instanceof ApiError) {
        throw err;
      }

      const isAbort = err instanceof Error && err.name === 'AbortError';
      if (isAbort) {
        throw new ApiTimeoutError();
      }

      if (method === 'GET' && attempt < maxAttempts) {
        await delay(400 * attempt);
        continue;
      }

      throw new ApiError(
        'NETWORK',
        'Unable to reach CampusCrack. Please check your internet connection and try again.',
        undefined,
        err
      );
    } finally {
      clearTimeout(timer);
    }
  }

  throw new ApiError('NETWORK', 'Request failed after retries.');
}
