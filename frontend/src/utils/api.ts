const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(method: string, path: string, body?: unknown) {
  const opts: RequestInit = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body !== undefined) {
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(`${API_BASE}${path}`, opts);
  if (!res.ok && res.status !== 404) {
    throw new Error(`API ${method} ${path} failed: ${res.status}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const db = {
  get: (path: string) => request('GET', `/api/db${path}`),
  put: (path: string, data: unknown) => request('PUT', `/api/db${path}`, data),
  patch: (path: string, data: unknown) => request('PATCH', `/api/db${path}`, data),
  delete: (path: string) => request('DELETE', `/api/db${path}`),
};

export async function fetchCategories() {
  const data = await request('GET', '/api/categories');
  return data?.trivia_categories ?? [];
}

export async function fetchQuestions(
  amount: number,
  category: number,
  difficulty: string
) {
  const params = new URLSearchParams({
    amount: String(amount),
    type: 'multiple',
  });
  if (category > 0) params.set('category', String(category));
  if (difficulty && difficulty !== 'any') params.set('difficulty', difficulty);

  const data = await request('GET', `/api/questions?${params}`);
  if (data?.response_code !== 0) {
    throw new Error('Failed to fetch questions from OpenTDB');
  }
  return data.results;
}
