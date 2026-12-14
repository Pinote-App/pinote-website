# Pinote web app (`/app`)

The Pinote web app lives at **pinoteapp.com/app/**. It is plain HTML, CSS and JavaScript with no build step, so GitHub Pages serves it as-is.

## Where things are
- `index.html`: the app's frame (top bar, sidebar on computers, folder-tab bar on phones).
- `css/app.css`: the app's look, matching the original Pinote app screens (dotted background, pill buttons, plain tab bar).
- `js/config.js`: **the only file with settings**: Supabase URL and publishable key, Paddle client token and price, and the Plus price, interval and trial.
- `js/store.js`: all data. It runs in **demo mode** (sample folders, and your own folders saved in your browser) until Supabase is filled in.
- `js/checkout.js`: opens Paddle's checkout. It never turns Plus on by itself.
- `js/cursor.js`: the cute cursors picked in Settings (candy cane by default). The choice is saved in the browser.
- `js/pet.js`: the screen pet (reindeer by default). It peeks out from behind folders and leaves a doodle or note, and it also stands next to the username in the profile banner (waves, sometimes walks). Picked in Settings.
- `js/guest.js`: the **guest workspace**. Until sign-up exists, visitors' folders are private drafts saved in their browser. "Saved on this device" only shows if the browser can really keep them after a reload. After a guest makes a folder, one card says "Create a free account to keep your folder" (only a "Got it" button until sign-up works).
- `js/games/`: the two games in the Games folder (Explore → "Games to take a break"): Catch the Notes and Sandwich Stack. `registry.js` lists them (add a game there), `art.js` has the drawings, `shell.js` the shared score bar and start/game-over screens. Styles: `css/games.css`.
- `js/views/`: one file per screen (Explore, Folders, Folder, Pinote, Plus, Settings, Games, Profile, Tutorial). `tutorial.js` is the Hawaii intro game behind the **?** button (make a folder, two pinotes with tap-to-add choices, then share it with pretend Mom and Dad); it's also offered once after the homepage door. `js/sound.js` plays its soft message pops whenever the browser allows sound.
- `../index.html`: the homepage entrance (folders pop in, "Welcome", the door), shown on every visit. `../favicon.svg`, `../favicon-32.png` and `../apple-touch-icon.png` are the glitter-folder bookmark icon.
- `../assets/catch-game.js` and `.css`: the original falling-notes game ("Catch the Notes"). Its card and score styles are shared by all the games.

## Real accounts and folder sharing (built 14 Dec 2026, not live yet)
Everything below switches on by itself once `js/config.js` has the Supabase URL and **publishable** key. With them empty, the site stays in demo mode (Guest, nothing shared).
- `js/cloud.js`: the Supabase connection (sign-up, sign-in, username step). The library loads from jsDelivr (`@supabase/supabase-js@2`).
- `js/views/auth.js`: `#/signin`, `#/signup` (email, password, username, Terms) and `#/welcome` (choose username after the email link).
- Your folders, Plus and Settings need sign-in; Explore, games and the intro game stay open to everyone.
- `js/share.js`: the ⋯ menu / press-and-hold on your folders → **Share** → type a username → the matching account shows → **Can edit** → Share. Also **Who has access** (owner removes people, members can leave).
- Sharing sends an **invitation**: it appears in the other person's bell (Notifications, with a number badge) with Accept / Decline. Until they accept, the owner sees "Invited" and can cancel, and the folder stays hidden from them. When they accept or decline, the owner gets a notification in their own bell (cancelling, deleting or blocking sends none).
- Folders page: **Shared with me** lists folders you accepted. Owner and editors can add and edit pinotes; an open shared folder checks for the other person's changes every 10 seconds.
- The rules live in the database, not here: `pinote-app/supabase/migrations/20261214120000_core_and_folder_sharing.sql`, tested by `pinote-app/supabase/tests/database/01_folder_sharing.test.sql`.
- Not built yet (later): sharing single pinotes, invite links (Messages, WhatsApp, Copy link), Can view, copying guest drafts into a new account (`guestDrafts()`), Explore from the database (it still shows sample folders).
- The Hawaii intro game keeps its pretend accounts (@hawaii.mom, @hawaii.dad); those names are reserved in the database.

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
