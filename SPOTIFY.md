# Connecting Spotify to the Now page

Do this once the site is online. You need Spotify Premium.

1. Go to https://developer.spotify.com/dashboard, log in and create an app.
   Choose **Web API**. For the redirect URI, use your real site address:
   `https://YOUR-SITE/api/spotify-connect`
2. If the app has a list of allowed users, add your own Spotify account.
3. In Vercel, open the project, then Settings, then Environment Variables. Add:
   - `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`, from the Spotify app page
   - `SPOTIFY_SETUP` with the value `on`
4. Redeploy, then open `https://YOUR-SITE/api/spotify-connect` and log in to Spotify.
5. Copy what it shows into Vercel as `SPOTIFY_REFRESH_TOKEN`.
6. Delete `SPOTIFY_SETUP` and redeploy.

Never put these values in this repository or send them to anyone. It is public.

Spotify logins last 6 months. When yours runs out, the page shows what you wrote
in `src/content/now.yaml` instead. Repeat steps 3 to 6 to reconnect.

To stop sharing what you listen to, delete `SPOTIFY_REFRESH_TOKEN` and redeploy.
