# Nevta · नेवता

Search a family gift register by voice or text on Android. Ask **“आरव सिंह का नेवता कितना है?”** and choose the right entry by village, occasion or serial number.

[Download the demo APK](https://github.com/Kamal-Nayan-Kumar/nevta-android/raw/refs/heads/main/demo/Nevta.apk) · [Watch the 22-second demo](https://github.com/Kamal-Nayan-Kumar/nevta-android/raw/refs/heads/main/demo/Nevta.mp4)

## Try it

Install the demo on Android 8 or newer with an updated Android System WebView. It includes 11 fictional entries across two registers. No account or server is needed.

1. Tap the microphone and ask the question above, or type `Aarav Singh`.
2. Say **“दूसरा वाला”** or tap the second result. Both rows show ₹321. One lists a book and the other lists flowers.
3. Try `Kavya Singh`. The first row has no cash amount recorded. Nevta keeps that field distinct from zero.

Search also handles partial names, spelling variations and Roman Hindi. You can browse by village or first letter, save a nickname on the device, and hear the selected entry in Hindi. The silent demo uses simulated voice input.

## Build locally

Use Node.js 22+, Python 3.10+ and npm.

```sh
npm ci
npm run build
npm test
```

Open `Neota.html` to try typed search. For the Android app, see the [APK build guide](android/README.md).

## Use your own records

Copy both [example tables](examples/) to a local `upload/` folder. Keep the filenames, dates and column layout, replace the rows, then rebuild. The demo uses fixed event labels in `app.jsx` and year filters in `search.js`. There is no in-app import.

**Keep personal builds private.** The generated HTML and APK contain readable copies of the tables. Never share those files or commit personal records. Typed search works offline. Android speech recognition and spoken playback may use online services.

Built by [Kamal Nayan Kumar](https://github.com/Kamal-Nayan-Kumar) · [X / Twitter](https://x.com/nayan90k) · [LinkedIn](https://www.linkedin.com/in/nayan90k/)
