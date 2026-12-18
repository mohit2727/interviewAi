// Talks to the API gateway. The address comes from NEXT_PUBLIC_API_URL (default: local gateway).
// Empty by default: the website passes /api/v1 calls on to the gateway itself (see next.config.js).
const BASE = process.env.NEXT_PUBLIC_API_URL ?? '';
const TOKEN_KEY = 'interview_ai_token';

export class ApiError extends Error {
  status: number;
  details: string[];
  constructor(message: string, status: number, details: string[] = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const getToken = (): string | null =>
  typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string) => window.localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => window.localStorage.removeItem(TOKEN_KEY);

export async function api<T>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  const token = getToken();
  if (token) headers.authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method: opts.method || 'GET',
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
  } catch {
    throw new ApiError('Cannot reach the server right now. Please try again in a moment.', 0);
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const details = Array.isArray(json?.error?.details) ? json.error.details.map(String) : [];
    throw new ApiError(json?.error?.message || json?.message || 'Something went wrong', res.status, details);
  }
  return (json?.data ?? json) as T;
}

export interface Turn {
  question: string;
  topic: string;
  answer?: string;
}
export interface Interview {
  interview_id: string;
  title: string;
  interview_type: string;
  target_role: string;
  difficulty: string;
  duration_minutes: number;
  state: string;
  turns: Turn[];
  answered: number;
  total_questions: number;
  created_at: string;
}
export interface User {
  id: string;
  email: string;
  full_name: string;
}
