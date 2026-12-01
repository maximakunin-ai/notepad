import { supabaseConfig, supabaseHeaders, json, errorResponse, validDay } from '../_shared/supabase.js';

export async function onRequestDelete({ request, env }) {
  const day = validDay(new URL(request.url).searchParams.get('day'));
  if (day === null) return new Response('Invalid day', { status: 400 });
  try {
    const { url, key } = supabaseConfig(env);
    const response = await fetch(`${url}/storage/v1/object/photos`, {
      method: 'DELETE',
      headers: supabaseHeaders(key, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ prefixes: [`day-${day}.webp`] })
    });
    if (!response.ok) throw new Error(await response.text());
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error, 'Cloud delete failed');
  }
}
