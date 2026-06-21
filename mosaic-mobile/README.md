# Mosaic Wall Mobile App

React Native (Expo) app for guests at the event. Collects name/mobile/email
+ a photo, then uploads to the backend, which assigns a grid cell and
broadcasts to the web wall in real time.

## Setup

```bash
npm install
npx expo start
```

Then either:
- **Physical phone** (recommended): install **Expo Go** from Play Store / App Store, scan the QR code shown in your terminal.
- **Android emulator**: press `a` in the Expo CLI.
- **iOS simulator** (Mac only): press `i`.

## ⚠️ Important: Configure the API URL

The default `API_URL` in `app.json` is `http://192.168.1.10:5000` — that's a placeholder.

**The phone CANNOT use `localhost`** — `localhost` on your phone means the phone itself, not your laptop. You must use your laptop's LAN IP.

### Find your laptop's LAN IP

| OS      | Command                              |
| ------- | ------------------------------------ |
| Windows | `ipconfig` (look for "IPv4 Address") |
| macOS   | `ipconfig getifaddr en0`             |
| Linux   | `ip a` (look for `inet` on wlan/eth) |

Example output: `192.168.1.14`

### Update the config

Edit `app.json` -> `expo.extra.apiUrl`:

```json
"extra": {
  "apiUrl": "http://192.168.1.14:5000",
  "eventId": "wedding-2026"
}
```

Then restart `npx expo start` (config is read at startup).

**Both your phone and laptop must be on the same Wi-Fi network.**

## End-to-end test (all 3 pieces together)

1. **Backend**: in `mosaic-backend/`, run `npm run dev`. Confirm `🚀 Server running on http://localhost:5000`.
2. **Create the event** (one-time per event):
   ```bash
   curl -X POST http://localhost:5000/api/events \
     -H "Content-Type: application/json" \
     -d '{"eventId":"wedding-2026","name":"Test","rows":30,"cols":40,"tileSize":40}'
   ```
3. **Web app**: in `mosaic-web/`, run `npm run dev`. Open `http://localhost:3000` — empty grid appears.
4. **Mobile app**: `npx expo start` and open in Expo Go. Fill the form, take a photo, submit.
5. Watch the photo pop into the **center** of the web app's grid (first submission). Submit more from the phone — they'll fill random cells.

## Files

```
mosaic-mobile/
├── App.js                          # navigation root (Form -> Success)
├── app.json                        # Expo config + API URL + Event ID
├── babel.config.js
├── package.json
└── src/
    ├── config.js                   # reads from Expo Constants.extra
    ├── screens/
    │   ├── FormScreen.js           # form + photo + submit
    │   └── SuccessScreen.js        # confirmation + submit-another
    ├── components/
    │   ├── FormInput.js            # labeled text input w/ validation
    │   └── PhotoPicker.js          # camera + gallery + preview
    ├── services/
    │   └── api.js                  # axios + submitGuest() with progress
    └── utils/
        ├── validation.js           # form field validators
        └── imageCompress.js        # resize + compress before upload
```

## Notes on UX

- **Auto-compress before upload**: photos are resized to 800px on long edge and JPEG-compressed at 70% quality. A 4MB camera photo becomes ~80KB, which uploads in well under a second on event Wi-Fi.
- **Progress shown live** during upload (% on the submit button).
- **Submit disabled** until name + mobile + photo are present. Email is optional.
- **Wall-full handled gracefully**: backend returns an error mentioning "full"; the app shows a friendly "Wall is full" alert.
- **Network errors** show a retry-friendly alert instead of crashing.
- **Square aspect ratio enforced** in the picker so all tiles look uniform on the wall.

## Building for production

When ready to install on guests' phones without Expo Go (or hand it to event staff on a kiosk device):

```bash
npx expo install expo-dev-client
npx expo run:android    # builds an APK for Android
npx expo run:ios        # Mac only
```

Or use EAS Build for cloud builds:
```bash
npm install -g eas-cli
eas build -p android --profile preview
```
