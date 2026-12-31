# Nevta · नेवता

[Narrated walkthrough and case study](https://www.nayan.me/projects/nevta) · 22s · fictional records and simulated voice input · English captions

I built Nevta for my parents so they could ask **“आरव सिंह का नेवता कितना है?”** and find the right entry in a family gift register.

**No LLM. No vector database. No backend.** The Android app searches the records on your phone. The demo APK is about 101 KB.

**[Try the live demo](https://nevta-android-demo.celestialearth64.chatgpt.site)** · [Download the demo APK](https://github.com/Kamal-Nayan-Kumar/nevta-android/raw/refs/heads/main/demo/Nevta.apk) · [Watch the 22-second demo](https://github.com/Kamal-Nayan-Kumar/nevta-android/raw/refs/heads/main/demo/Nevta.mp4)

[![Nevta showing two entries for Aarav Singh and the different gifts recorded in each year](demo/preview.gif)](https://nevta-android-demo.celestialearth64.chatgpt.site)

## Try it

The demo has 11 fictional entries across two registers. Type in your browser or install the APK on Android 8+ with an updated Android System WebView. Voice support depends on your browser or phone.

1. Search for `Aarav Singh` or ask the question above in Hindi.
2. Tap the second result or say **“दूसरा वाला”**. Both entries show ₹321, but the first lists a book and the second lists flowers.
3. Try `Kavya Singh`. The first entry has no cash amount recorded. Nevta keeps that distinct from zero.

## How search works

- **Hindi and Roman Hindi** — Nevta filters common question words, normalizes Hindi digits and recognizes familiar spellings and some Bhojpuri phrases.
- **Fuzzy search** — [The search code](search.js) compares sound patterns, partial words, spelling edits and shared three-character sequences. Try `Aaravv Singh`.
- **Choosing the right person** — When names repeat, compare the village, occasion and serial number. You can narrow the list by voice or browse by village and first letter.
- **Spoken results** — Hear the selected row in Hindi. Save a nickname on the device for future searches.

The video and animated preview simulate voice input.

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

**Keep personal builds private.** The generated HTML and APK contain readable copies of the tables. Never share those files or commit personal records. Typed search works offline. Speech recognition and spoken playback may use online services.

---

**Built by Kamal Nayan Kumar**

[X / Twitter](https://x.com/nayan90k) · [GitHub](https://github.com/Kamal-Nayan-Kumar) · [LinkedIn](https://www.linkedin.com/in/nayan90k?utm_source=share_via&utm_content=profile&utm_medium=member_android)
