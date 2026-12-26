// What Spotify is playing now, or the last song played. Runs on Vercel.
const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: refresh } = process.env;
let token = '', until = 0;
async function login() {
  if (token && Date.now() < until) return token;
  const r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }) });
  if (!r.ok) throw new Error('login ' + r.status);
  const j = await r.json(); token = j.access_token; until = Date.now() + (j.expires_in - 60) * 1000; return token;
}
export function song(t, playing) {
  const art = (t.album?.images || t.images || t.show?.images || []).find((i) => i.width && i.width <= 320) || (t.album?.images || t.images || [])[0];
  return { playing, title: t.name, by: t.artists ? t.artists.map((a) => a.name).join(', ') : t.show?.name || '', art: art?.url || '', url: t.external_urls?.spotify || '' };
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=60');
  if (!id || !secret || !refresh) return res.status(200).json({});
  try {
    const h = { headers: { Authorization: 'Bearer ' + (await login()) } }, api = 'https://api.spotify.com/v1/me/player/';
    const now = await fetch(api + 'currently-playing?additional_types=track,episode', h);
    if (now.status === 200) { const j = await now.json(); if (j.item && j.is_playing) return res.status(200).json(song(j.item, true)); }
    const last = await fetch(api + 'recently-played?limit=1', h);
    if (last.ok) { const t = (await last.json()).items?.[0]?.track; if (t) return res.status(200).json(song(t, false)); }
    return res.status(200).json({});
  } catch (e) { console.error('spotify:', e.message); return res.status(200).json({}); }
}
