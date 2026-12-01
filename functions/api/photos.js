import { supabaseConfig, supabaseHeaders, json, errorResponse } from '../_shared/supabase.js';

export async function onRequestGet({ env }) {
  try {
    const { url, key } = supabaseConfig(env);
    const response = await fetch(`${url}/storage/v1/object/list/photos`, {
      method: 'POST',
      headers: supabaseHeaders(key, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ prefix: '', limit: 100, offset: 0, sortBy: { column: 'name', order: 'asc' } })
    });
    if (!response.ok) throw new Error(await response.text());
    const objects = await response.json();
    const photos = objects.map(item => {
      const match = String(item.name || '').match(/^day-(\\d+)\\.webp$/);
      return match ? { day: Number(match[1]), url: `${url}/storage/v1/object/public/photos/${item.name}` } : null;
    }).filter(Boolean);
    return json({ photos });
  } catch (error) {
    return errorResponse(error, 'Could not load photos');
  }
}
