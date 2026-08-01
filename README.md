# REVERB — Music Streaming UI Clone

A Spotify-style music streaming interface — sidebar library, playlist grid,
searchable track list, and a fully working now-playing bar (play/pause,
next/previous, seek, shuffle, repeat, volume, like).

## Important — what this is (and isn't)
This is a **frontend UI/UX clone** — it recreates the browsing and playback
*interface* with **original branding and fictional content** (made-up
tracks, artists, playlists). There's no real audio file playback (the
"now playing" bar and progress simulate playback with a timer, not an
actual `<audio>` source), no backend, and no user accounts — it's a
front-of-house browsing + playback UI you can restyle, wire up to real
audio files, and reuse.

## Files
- `index.html`
- `style.css`
- `script.js` — 14 fictional tracks across 5 playlists, plus all
  sidebar/grid/playlist/search/now-playing logic

## How to use it
1. Keep all three files in the same folder.
2. Open `index.html` in a browser to preview, or upload all 3 files to any
   static host (GitHub Pages, Netlify, Vercel) — no backend required.

## What works
- Sidebar: Home / Search / Your Library + playlist shortcuts
- Playlist grid on Home, each with a hover "play" button
- Full playlist view — track list, header art, "play all"
- Search — filters tracks by title, artist, or genre as you type
- Now-playing bar — play/pause, next/previous, seek bar, shuffle, repeat,
  volume slider, and a like (heart) button that adds tracks to "Liked Songs"
- Playback is simulated with a timer (ticks the progress bar and
  auto-advances to the next track) — there is no real audio engine

## Adding real audio
To make it actually play sound, add an `<audio id="player">` element and,
inside `script.js`, point `player.src` at a real file when `playAtIndex()`
runs, then drive the seek bar off `timeupdate` instead of the simulated
timer. Everything else (UI state, queue, likes, search) will keep working
as-is.

## Customizing the content
Open `script.js` and edit the `TRACKS` and `PLAYLISTS` arrays near the top:
```js
{ id:15, title:'Your Track', artist:'Your Artist', duration:200, hue:210, genre:'Lo-fi' }
```
`hue` (0–360) controls that track's gradient cover-art color. Add the new
track's `id` to any playlist's `trackIds` array to include it there.

## Customizing the look
Colors and fonts are CSS variables at the top of `style.css`:
```css
:root{
  --coral:#ff6f59;   /* primary accent — play buttons, active states */
  --teal:#2dd4bf;    /* available secondary accent */
  --violet:#9b7bff;  /* available secondary accent */
}
```

## Notes
- Fully responsive; sidebar collapses behind a ☰ button on small screens,
  and the now-playing bar simplifies to essentials on mobile.
- No frameworks or build tools required.
- No real audio, backend, or accounts — this is a browsing + playback UI
  only, ready to wire up to a real audio source.
