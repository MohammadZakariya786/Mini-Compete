// simple fetch helper (no axios, keeps dependency small)
export async function apiRequest(
  endpoint: string,
  method = 'GET',
  body?: any,
  token?: string,
  extraHeaders?: Record<string,string>
) {
  const url = `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`;
  const headers: Record<string,string> = {
    'Content-Type': 'application/json',
    ...(extraHeaders || {}),
  };
  const t = token || (typeof window !== 'undefined' ? localStorage.getItem('token') : null);
  if (t) headers['Authorization'] = `Bearer ${t}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    let parsed;
    try { parsed = JSON.parse(errText); } catch {}
    const message = parsed?.message || errText || `HTTP ${res.status}`;
    throw new Error(message);
  }
  // allow empty responses
  const text = await res.text();
  return text ? JSON.parse(text) : {};
}
