// One-time login that gives you the SPOTIFY_REFRESH_TOKEN. Only works while SPOTIFY_SETUP is "on".
import { randomBytes } from 'node:crypto';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const page = (t) => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Connect Spotify</title><body style="font:18px/1.5 system-ui;max-width:40em;margin:3em auto;padding:0 1em">${t}`;
export default async function handler(req, res) {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_SETUP: on } = process.env;
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('Referrer-Policy', 'no-referrer'); res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (on !== 'on' || !id || !secret) return res.status(404).send(page('Not found.'));
  const back = `https://${req.headers.host}/api/spotify-connect`, { code, state, error } = req.query;
  if (error) return res.status(400).send(page('Spotify was not connected: ' + esc(error)));
  if (!code) {
    const s = randomBytes(16).toString('hex'); res.setHeader('Set-Cookie', `sp=${s}; HttpOnly; Secure; SameSite=Lax; Path=/api/spotify-connect; Max-Age=600`);
    res.setHeader('Location', 'https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id: id, response_type: 'code', redirect_uri: back, state: s, scope: 'user-read-currently-playing user-read-recently-played' })); return res.status(302).end();
  }
  const mine = /(?:^|; )sp=([0-9a-f]{32})/.exec(req.headers.cookie || '')?.[1];
  if (!mine || mine !== state) return res.status(400).send(page('That login has run out. <a href="/api/spotify-connect">Start again</a>.'));
  const r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: back }) });
  if (!r.ok) return res.status(502).send(page('Spotify did not accept the login. <a href="/api/spotify-connect">Start again</a>.'));
  const j = await r.json(); res.setHeader('Set-Cookie', 'sp=; HttpOnly; Secure; Path=/api/spotify-connect; Max-Age=0');
  return res.status(200).send(page(`<h1>Connected</h1><p>Copy this into Vercel as <b>SPOTIFY_REFRESH_TOKEN</b>. Keep it private, like a password.</p><textarea readonly rows="6" style="width:100%">${esc(j.refresh_token)}</textarea><p>Then remove <b>SPOTIFY_SETUP</b> and redeploy.</p>`));
}
