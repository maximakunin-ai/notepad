import { supabaseConfig, supabaseHeaders, json, errorResponse, validDay } from '../_shared/supabase.js';

export async function onRequestPost({ request, env }) {
  const day = validDay(new URL(request.url).searchParams.get('day'));
  if (day === null) return new Response('Invalid day', { status: 400 });
  const contentType = request.headers.get('content-type') || '';
  if (!contentType.startsWith('image/')) return new Response('Only images are accepted', { status: 415 });

  try {
    const data = await request.arrayBuffer();
    if (!data.byteLength) return new Response('Empty image', { status: 400 });
    if (data.byteLength > 8 * 1024 * 1024) return new Response('Image is too large (max 8 MB)', { status: 413 });

    const { url, key } = supabaseConfig(env);
    const path = `day-${day}.webp`;
    const response = await fetch(`${url}/storage/v1/object/photos/${path}`, {
      method: 'POST',
      headers: supabaseHeaders(key, { 'Content-Type': 'image/webp', 'x-upsert': 'true' }),
      body: data
    });
    if (!response.ok) throw new Error(await response.text());
    return json({ day, url: `${url}/storage/v1/object/public/photos/${path}` });
  } catch (error) {
    return errorResponse(error, 'Cloud upload failed');
  }
}
