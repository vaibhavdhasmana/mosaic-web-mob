# Mosaic Wall Backend

Node.js + Express + Socket.IO + MongoDB backend for the Image Mosaic Wall project.

## Setup

```bash
npm install
cp .env.example .env
# edit .env -> set your MONGO_URI (local mongod, or MongoDB Atlas connection string)
npm run dev      # uses nodemon
# or
npm start
```

By default `STORAGE_DRIVER=local` — images are saved to the `/uploads` folder
and served statically at `http://localhost:5000/uploads/<filename>`.

To switch to S3 or Cloudinary later, just change `.env`:

```
STORAGE_DRIVER=s3
# fill in AWS_* vars
```
or
```
STORAGE_DRIVER=cloudinary
# fill in CLOUDINARY_* vars
```
No code changes needed anywhere else.

## 1. Create an event (run once before the live event starts)

```bash
curl -X POST http://localhost:5000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "wedding-2026",
    "name": "Sharma Wedding",
    "rows": 30,
    "cols": 40,
    "tileSize": 40
  }'
```

This pre-seeds 1200 grid cells (30x40) for this event. The center cell is
marked so the very first guest photo lands exactly in the middle.

## 2. Get grid config (web app calls this on load)

```bash
curl http://localhost:5000/api/events/wedding-2026/config
```

## 3. Get current wall state (web app calls this on load/refresh)

```bash
curl http://localhost:5000/api/events/wedding-2026/wall
```

## 4. Submit a guest + photo (mobile app calls this)

```bash
curl -X POST http://localhost:5000/api/guests \
  -F "name=Vaibhav" \
  -F "mobile=9999999999" \
  -F "email=vaibhav@example.com" \
  -F "eventId=wedding-2026" \
  -F "image=@/path/to/photo.jpg"
```

This will:
1. Reserve a free grid cell (center if it's the first submission, random otherwise)
2. Upload the image via the active storage driver
3. Save the guest record to MongoDB
4. Emit a `tile-placed` Socket.IO event to every web client subscribed to `wedding-2026`

## Socket.IO contract (for the web app)

```js
import { io } from "socket.io-client";
const socket = io("http://localhost:5000");

socket.emit("join-event", "wedding-2026");

socket.on("tile-placed", (data) => {
  // data = { cellId, row, col, imageUrl, name }
  // place imageUrl into the grid cell at (row, col)
});
```

## Folder structure

```
mosaic-backend/
├── server.js                  # entry point
├── config/db.js                # mongo connection
├── models/
│   ├── Event.js                # event + grid config
│   ├── GridCell.js             # one doc per grid cell, occupancy state
│   └── Guest.js                # guest submissions
├── routes/
│   ├── eventRoutes.js          # create event, get config, get wall state
│   └── guestRoutes.js          # guest form + photo submission
├── services/
│   ├── gridService.js          # cell assignment logic (atomic, race-safe)
│   └── storage/
│       ├── index.js            # picks driver based on STORAGE_DRIVER env
│       ├── local.storage.js
│       ├── s3.storage.js
│       └── cloudinary.storage.js
├── sockets/socketHandler.js    # Socket.IO room join + broadcast
└── uploads/                    # local image storage (gitignored)
```

## Notes on concurrency

`gridService.assignCell()` uses MongoDB's atomic `findOneAndUpdate` so two
guests submitting at the exact same moment can never be assigned the same
cell — important at a live event where many phones may submit within
seconds of each other.
