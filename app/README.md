# Pinote web app (`/app`)

The Pinote web app lives at **pinoteapp.com/app/**. It is plain HTML, CSS and JavaScript with no build step, so GitHub Pages serves it as-is.

## Where things are
- `index.html`: the app's frame (top bar, sidebar on computers, folder-tab bar on phones).
- `css/app.css`: the app's look, matching the original Pinote app screens (dotted background, pill buttons, plain tab bar).
- `js/config.js`: **the only file with settings**: Supabase URL and publishable key, Paddle client token and price, and the Plus price, interval and trial.
- `js/store.js`: all data. It runs in **demo mode** (sample folders, and your own folders saved in your browser) until Supabase is filled in.
- `js/checkout.js`: opens Paddle's checkout. It never turns Plus on by itself.
- `js/cursor.js`: the cute cursors picked in Settings (candy cane by default). The choice is saved in the browser.
- `js/pet.js`: the screen pet (reindeer by default) that peeks out from behind folders and leaves a doodle or note. Picked in Settings.
- `js/games/`: the games in Explore → "Games to take a break". `registry.js` lists them (add a game there), `art.js` has the drawings, `shell.js` the shared score bar and start/game-over screens. Styles: `css/games.css`.
- `js/views/`: one file per screen (Explore, Folders, Folder, Pinote, Plus, Settings, Games).
- `../assets/catch-game.js` and `.css`: the original falling-notes game ("Catch the Notes"). Its card and score styles are shared by all the games.

## Safety rules
- `config.js` is public. Put **only** the Supabase *publishable* key and the Paddle *client-side token* (`test_…` / `live_…`) there.
- **Never** put the Supabase secret key, a Paddle API key or a webhook secret in this folder. They go into Supabase Edge Function secrets.
- Demo mode's Plus rules run in the browser, so they are **not security**. Real Plus access is enforced by the database once Supabase is connected.
- Keep `paddle.environment` on `"sandbox"` until live payments are approved.

## Trying it locally
Open the project in a terminal and run:

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765/app/ in a browser. In **Settings → Demo tools** you can pretend to be Plus, or reset the demo.
