# Mosaic Wall Web App

React + Vite frontend that renders the live mosaic wall. Listens for new
tiles via Socket.IO and drops each photo into its assigned grid cell with
a pop-in animation.

## Setup

```bash
npm install
cp .env.example .env
# edit .env if your backend is not at localhost:5000
npm run dev
```

Then open: `http://localhost:3000` — it will auto-redirect to
`/wall/<VITE_DEFAULT_EVENT_ID>` (default `wedding-2026`).

To view a specific event manually:
```
http://localhost:3000/wall/your-event-id
```

## What it does

1. On load: fetches grid config (`rows`, `cols`, `tileSize`) and the current
   wall state (already-occupied cells), so refreshing the page never loses
   tiles that were placed earlier.
2. Connects to the backend Socket.IO server and joins the room for this
   event (`socket.emit('join-event', eventId)`).
3. Listens for `tile-placed` events. Each event includes
   `{ cellId, row, col, imageUrl, name }`. The component updates the
   internal tile map and the new cell animates in with a glow + pop.
4. The status bar at the top shows live connection state, photo count, and
   a thumbnail of the latest guest.

## Files

```
mosaic-web/
├── index.html
├── vite.config.js
├── .env.example
├── src/
│   ├── main.jsx                       # router + entry
│   ├── styles.css
│   ├── pages/
│   │   └── MosaicWall.jsx             # main page
│   ├── components/
│   │   ├── MosaicGrid.jsx             # the grid itself
│   │   └── StatusBar.jsx              # connection / count / latest guest
│   ├── hooks/
│   │   └── useMosaicWall.js           # REST + socket + state machine
│   └── services/
│       ├── api.js                     # axios REST client
│       └── socket.js                  # singleton socket.io-client
```

## Display tips for the actual event

- Use a large screen / projector — the grid auto-scales but you'll want to
  pick `tileSize` in the backend `createEvent` call so `rows * tileSize`
  matches the display height roughly.
- Open the URL on the display device once and just leave it; it will
  auto-reconnect if the socket drops.
- If the screen is huge, you can increase `tileSize` to make each photo
  more visible.
