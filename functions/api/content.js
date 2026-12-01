import { supabaseConfig, supabaseHeaders, json, errorResponse } from '../_shared/supabase.js';

export async function onRequestGet({ env }) {
  try {
    const { url, key } = supabaseConfig(env);
    const response = await fetch(`${url}/rest/v1/trip_content?id=eq.1&select=content`, {
      headers: supabaseHeaders(key)
    });
    if (!response.ok) throw new Error(await response.text());
    const rows = await response.json();
    return json({ content: rows.length ? rows[0].content : null });
  } catch (error) {
    return errorResponse(error, 'Could not load trip content');
  }
}

export async function onRequestPut({ request, env }) {
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 200 * 1024) return json({ error: 'Content is too large' }, 413);
    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: 'Invalid JSON' }, 400); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid content payload' }, 400);

    const { url, key } = supabaseConfig(env);
    const response = await fetch(`${url}/rest/v1/trip_content?on_conflict=id`, {
      method: 'POST',
      headers: supabaseHeaders(key, { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify({ id: 1, content: body })
    });
    if (!response.ok) throw new Error(await response.text());
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error, 'Could not sync trip content');
  }
}
