export function supabaseConfig(env) {
  const url = String(env.SUPABASE_URL || '').replace(/\/$/, '');
  const key = env.SUPABASE_ANON_KEY || '';
  if (!url || !key) throw new Error('Supabase environment variables are missing');
  return { url, key };
}

export function supabaseHeaders(key, extra = {}) {
  return { apikey: key, ...extra };
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store, max-age=0', ...headers }
  });
}

export function errorResponse(error, message) {
  console.error(message, error);
  const detail = error instanceof Error ? error.message : String(error);
  return json({ error: message, detail }, 500);
}

export function validDay(value) {
  const day = Number(value);
  return Number.isInteger(day) && day >= 0 && day <= 40 ? day : null;
}
